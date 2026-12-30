// Sessel: hinsetzen und aus dem Fenster schauen. Die Anzeige verschwindet, der Mitbewohner setzt sich dazu, ab und zu kommt ein Gedanke.
import { DIRS, centerOf } from './sim.js';
const G = .025, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// Je Ort eigene Gedanken, dazu welche für überall
export const THINK = [
  ['Unten ruft jemand eine Bestellung. Einmal scharf, wie immer.', 'Alles hier war mal Schrott. Irgendwie auch du.', 'Die Hochstraße klingt nachts fast wie Meer.', 'Hier hat alles angefangen. Der Fleck am Boden ist noch da.'],
  ['Das Wasser trägt jedes Licht zweimal.', 'Irgendwo unter der Brücke übt jemand Saxofon.', 'Ein Papierlicht treibt vorbei. Du liest den Wunsch nicht.', 'Die Boote haben es nie eilig.'],
  ['Hundert Schirme, und keiner bleibt stehen.', 'Du fragst dich, wohin sie alle gehen. Dann ist wieder Grün.', 'An Tisch vier spielt jemand seit gestern. Er gewinnt nicht.', 'Der Kaffee ist kalt. Du trinkst ihn trotzdem.'],
  ['Es riecht nach Regen und gebratenem Knoblauch.', 'Von oben sieht der Markt aus wie ein warmes Lagerfeuer.', 'Eine Lampe flackert. Niemand repariert sie, alle mögen sie.', 'Regen auf Glas. Mehr braucht ein Abend nicht.'],
  ['Der letzte Zug ist immer hell erleuchtet und fast leer.', 'Jemand am Zugfenster hat gewinkt. Oder sich gekratzt.', 'Früher hat hier ein Mensch jede Weiche gestellt.', 'Neun Sekunden Lärm, dann ist es wieder still.'],
  ['Von hier oben hört man die Stadt nicht mehr. Man sieht sie atmen.', 'Achtundachtzig Stockwerke. Die Garage findest du trotzdem sofort.', 'Drüben brennt noch ein Büro. Ihr macht wohl beide Überstunden.', 'So viele Fenster. Hinter jedem ein eigener Abend.'],
  ['Die Tänzerin aus Licht tanzt auch, wenn keiner hinsieht.', 'Nebenan checkt jemand für genau eine Nacht ein.', 'Eine Schlafkapsel gleitet vorbei. Drinnen liest noch jemand.', 'Auf der Brücke bist du weder hier noch dort. Das ist schön.'],
  ['Jedes Lied der Stadt kommt zuerst hier vorbei.', 'Der Nebel hat die Straßen mitgenommen. Morgen bringt er sie zurück.', 'Im Rauschen klingt es kurz, als würde jemand deinen Namen sagen.', 'Ein rotes Licht blinkt. Es sagt nur: Ich bin noch da.'],
  ['Hier oben ist immer gerade Abend.', 'Unter den Wolken regnet es bestimmt noch.', 'Ein Ballon zieht vorbei. Er hat Zeit.', 'Man vergisst hier oben, was man eigentlich reparieren wollte.'],
  ['Der helle Fleck da unten, das ist zu Hause.', 'Auf der Erde gehen gerade tausend Lichter aus und tausend an.', 'Es ist so still, dass du die Lüfter beim Namen kennst.', 'Von hier passt die ganze Neonstadt hinter deinen Daumen.'],
  ['Die Erde geht auf. Sie macht das einfach so, jeden Tag.', 'Deine Fußspuren draußen bleiben länger als jede Reklame.', 'Von der Garage bis hierher. Mit ein paar Kabeln.', 'Irgendwo da oben wartet jemand auf eine Portion Nudeln.'],
];
export const ANY = ['Die Lüfter summen einen Ton, den nur du kennst.', 'Fünf Minuten. Dann machst du weiter. Oder zehn.', 'Alles blinkt grün. So klingt Ruhe.', 'Das Geld kommt von allein. Du auch wieder zu dir.', 'Heute muss nichts mehr fertig werden.', 'Morgen neue Kabel. Heute nur Lichter.'];
export class Seat {
  // h: sound, blocked(x, z), mate, rest(), leave()
  constructor(world, game, pl, h) { Object.assign(this, { world, game, pl, h, on: false, k: 0 }); const el = this.el = document.createElement('div'); el.id = 'seat'; el.hidden = true; el.innerHTML = '<p></p><div class="sk"><span><kbd>Maus</kbd>Umsehen</span><span><kbd>Klick</kbd>Aufstehen</span></div>'; document.body.append(el); }
  open(e) {
    const [x, z] = centerOf(e), n = DIRS[e.rot].n; Object.assign(this, { on: true, e, t: 0, said: 0, next: 5, sat: 0, x: x * G + n[0] * .02, z: z * G + n[1] * .02, dir: Math.atan2(-n[0], -n[1]), pit: .02, dy: 0, dp: 0, mt: 0 }); this.yaw = this.dir; this.win = n[0] < 0;
    this.bag = [...THINK[this.game.s.room], ...ANY].sort(() => Math.random() - .5); this.bag.sort((a, b) => ANY.includes(a) - ANY.includes(b) + (Math.random() - .5) * 1.5); this.el.hidden = false; this.el.className = ''; this.el.querySelector('p').className = ''; document.body.classList.add('sit'); this.h.sound('sit');
  }
  leave() { if (!this.on) return; this.on = false; const P = this.pl; P.yaw = this.yaw; P.pitch = this.pit; document.body.classList.remove('sit'); this.el.className = 'off'; this.h.sound('sit', 1); this.h.leave?.(); }
  // sofort, ohne Übergang
  drop() { this.leave(); this.k = 0; this.el.hidden = true; }
  press() { if (this.t > .5) this.leave(); } release() {}
  move(dx, dy) { this.dy -= dx * .0017; this.dp -= dy * .0017; }
  hint() { return ''; }
  say(s) { const p = this.el.querySelector('p'); p.classList.remove('in'); clearTimeout(this.tm); this.tm = setTimeout(() => { p.textContent = s; p.classList.add('in'); }, p.textContent ? 900 : 0); }
  update(dt, T, cam) {
    this.k = clamp(this.k + (this.on ? dt / 1.1 : -dt / .55), 0, 1); if (!this.k) { if (!this.on && !this.el.hidden) this.el.hidden = true; return; } const g = this.game, s = g.s;
    if (this.on) {
      if (!g.ent.has(this.e.id)) return this.drop(); this.t += dt; const q = 1 - Math.exp(-dt * 11), a = this.dy * q, b = this.dp * q; this.dy -= a; this.dp -= b; this.yaw = this.dir + clamp(turnTo(this.dir, this.yaw) + a, -1.7, 1.7); this.pit = clamp(this.pit + b, -.95, .85); if (this.t > 5.5) this.el.classList.add('calm');
      if ((this.next -= dt) <= 0) { if (this.showing) { this.showing = 0; this.el.querySelector('p').classList.remove('in'); this.next = 9 + Math.random() * 7; } else { const L = this.bag, l = L.shift(); L.push(l); this.say(l); this.showing = 1; this.next = 7.5; } }
      if (this.win && s.showT < 1e8) s.showT -= dt * 2; // wer hinausschaut, erlebt mehr
      if (this.t > 20 && !this.sat) { this.sat = 1; const r = this.h.rest(); if (r) { this.say(r); this.showing = 1; this.next = 8; } }
      if ((this.mt -= dt) <= 0) { this.mt = 3; this.h.mate.sitBy(this.x, this.z, this.dir); }
    }
    const e = this.k * this.k * (3 - 2 * this.k), P = cam.position, y = 1.13 + Math.sin(T * .9) * .006; P.set(P.x + (this.x - P.x) * e, P.y + (y - P.y) * e, P.z + (this.z - P.z) * e); const R = cam.rotation; R.set(R.x + (this.pit - R.x) * e, R.y + turnTo(R.y, this.yaw) * e, R.z * (1 - e) + Math.sin(T * .37) * .004 * e); cam.updateMatrixWorld();
  }
}

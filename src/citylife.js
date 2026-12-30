// Was draußen passiert und was man am Fenster davon hat: Stadtereignisse, eigene Werbetafel, Tageszeit
export const EVENTS = { // Name, Dauer, ab Level, im All möglich
  feuer: ['Feuerwerk', 26, 1, 1], drohnen: ['Drohnen am Himmel', 34, 3, 1], laternen: ['Laternenfest', 46, 2, 0], parade: ['Parade', 24, 1, 1], gast: ['Großer Gast am Fenster', 30, 2, 1], jagd: ['Verfolgungsjagd', 9, 2, 1], dunkel: ['Stromausfall', 48, 4, 1], neujahr: ['Silvester mit Countdown', 52, 99, 1],
};
// Silvester nach der echten Uhr: NYZ Sekunden nach dem Start der Show steht die Null am Himmel
export const NYZ = 14.6, newYear = d => d.getFullYear() + (d.getMonth() > 5 ? 1 : 0);
const eve = d => d.getMonth() === 11 && d.getDate() === 31, jan = d => d.getMonth() === 0 && d.getDate() < 8;
// Tageszeiten in Spielminuten. Die Neonstadt bleibt meist Nacht, dazwischen kurze Übergänge
export const DAYS = { nacht: ['Nacht', 9], morgen: ['Morgennebel', 3], abend: ['Sonnenuntergang', 3.5], tief: ['Tiefe Nacht', 4] }, DAYORDER = ['nacht', 'tief', 'morgen', 'abend'];
// Jeder Ort hat seine eigene Parade
export const PARADE = ['Nudelparade', 'Bootskorso auf dem Kanal', 'Straßentanz', 'Fest der Lampions', 'Der Geisterzug hat frei', 'Betriebsausflug', 'Poolparty', 'Fest der Funker', 'Ballonrennen', 'Treffen der Raumfahrer', 'Mondolympiade'], PARN = 9;
// Großer Gast: schaut an jedem Ort jemand anderes zum Fenster herein und spielt Verstecken
export const GUEST = [['Der Riesenkater', 'Er hat die Nudeln gerochen'], ['Die Krake aus dem Kanal', 'Sie wollte nur mal schauen, wer da oben Licht hat'], ['Der Superfan', 'Er steht seit gestern in der Schlange'], ['Das Glücksschaf', 'Es hat sich zwischen den Lampions verlaufen'], ['Der Schaffner von Gleis 0', 'Er sucht einen Fahrgast von 2049'], ['Der Fensterputzer', 'Etage 88, ohne Seil. Er macht das schon immer so'], ['Die größte Badeente der Welt', 'Der Pool war ihr zu klein'], ['Sendeturm Sieben', 'Er hat dein Signal gehört und ist rübergekommen'], ['Der Wolkenvogel', 'Er wohnt hier oben und will seine Miete'], ['Der Besuch von nebenan', 'Nebenan sind vier Lichtjahre'], ['Der Mondhase', 'Es gibt ihn also doch']], GUESTN = 8;
export const BOARDB = .05, BOARD = ['Neon', 'Magazin', 'Warnung', 'Rackfotos', 'Graffiti'];
export const CITYLIFE = {
  // Ereignisse: alle paar Minuten eines, nie zweimal dasselbe hintereinander
  clock() { return new Date(); },
  yearTick(dt) { // punkt Mitternacht für alle, die gerade spielen. Wer erst im Januar wiederkommt, bekommt das Fest nachgeholt
    if ((this.yearT = (this.yearT ?? 2) - dt) > 0) return; this.yearT = .2; const s = this.s, d = this.clock(), y = newYear(d); if (s.ny === y || (s.showT ?? 0) > 1e8) return; const left = (new Date(y, 0, 1) - d) / 1000;
    if (eve(d) && left <= NYZ && left > 3) { if (this.showOn) this.showEnd(this.showOn); this.callShow('neujahr'); } else if (jan(d) && !this.busy && !this.showOn && this.deeds >= 14 && (this.yearN = (this.yearN || 0) + 1) > 8) this.callShow('neujahr'); else if (!eve(d) || left > 60) this.yearT = 5;
  },
  yearGift() { const s = this.s, d = this.clock(), y = newYear(d); if (s.ny === y || !jan(d) && !(eve(d) && new Date(y, 0, 1) - d < 6e4)) return 0; s.ny = y; this.addCores(10); s.inv.crate = (s.inv.crate || 0) + 1; this.emit('inv'); return 10; },
  cityTick(dt) {
    this.yearTick(dt); const s = this.s; if (this.party > 0 && !this.busy && (this.party -= dt) <= 0) this.callShow('feuer'); if (this.showOn) { if ((this.showL -= dt) <= 0) this.showEnd(this.showOn); }
    else if (!this.busy && this.deeds >= 14) { s.showT = (s.showT ?? 70) - dt * this.mod('luck'); if (s.showT <= 0) { const sp = s.room > 8, L = Object.keys(EVENTS).filter(k => k !== s.showWas && EVENTS[k][2] <= s.level && (!sp || EVENTS[k][3])); const d = this.clock(); this.callShow(eve(d) && this.rnd() < .5 ? 'feuer' : L[Math.floor(this.rnd() * L.length)]); if (eve(d)) s.showT *= .5; } }
    s.dayT = (s.dayT ?? 240) - dt; if (s.dayT <= 0) this.setDay(DAYORDER[(DAYORDER.indexOf(s.day || 'nacht') + 1) % DAYORDER.length]);
  },
  callShow(k) { if (!EVENTS[k] || this.showOn) return false; const s = this.s; this.showOn = k; this.showL = EVENTS[k][1] + 4; s.showWas = k; s.showT = 230 + this.rnd() * 190; s.stats.shows = (s.stats.shows || 0) + 1; if (k === 'dunkel') { this.outage = true; this.outHelp = 0; } this.emit('show', k); return true; },
  showEnd(k) { if (this.showOn !== k) return false; this.showOn = null; if (this.outage) { this.outage = false; this.emit('lights', {}); } return true; },
  // Durchatmen im Sessel: fünf Minuten lang 10 % mehr Erlös
  restUp() { const s = this.s; s.stats.rests = (s.stats.rests || 0) + 1; if (!this.ready('rest', 480)) return false; s.rest = 300; return true; },
  setDay(k) { if (!DAYS[k]) return false; this.s.day = k; this.s.dayT = DAYS[k][1] * 60; this.emit('day', k); return true; },
  get spare() { return Math.max(0, (this.wattCap || 0) - (this.watt || 0)); },
  helpOut() { // Reserve ins Stadtnetz einspeisen
    if (!this.outage) return null; const need = Math.max(60, Math.round((this.wattCap || 0) * .08)); if (this.spare < need) return { need }; this.outage = false; const v = Math.round(this.huntPay() * 1.8), s = this.s; this.earn(v); this.addCores(3); s.fans = (s.fans || 0) + 60 + s.level * 12; s.stats.lights = (s.stats.lights || 0) + 1; this.showL = 4; this.emit('lights', { v, core: 3 }); return { v, core: 3 };
  },
  // Parade: Wer eine Figur anklickt, sammelt sie ein. Alle neun bringen eine Beutekiste
  paradeHit(n) { const s = this.s, v = Math.round(this.huntPay() * (.05 + n * .012)); this.earn(v); s.stats.parade = (s.stats.parade || 0) + 1; const all = n >= PARN; if (all) { this.give('crate'); this.addCores(3); } return { v, all }; },
  // Großer Gast: achtmal kitzeln, dann lässt er etwas da
  guestHit(n) { const s = this.s, v = Math.round(this.huntPay() * (.06 + n * .02)), all = n >= GUESTN; this.earn(v); if (all) { s.stats.guests = (s.stats.guests || 0) + 1; this.give('crate'); this.addCores(4); s.fans = (s.fans || 0) + 40 + s.level * 8; } return { v, all }; },
  // Werbetafel gegenüber
  boardCost() { return Math.round(this.huntPay() * 14); },
  buyBoard() { const s = this.s, c = this.boardCost(); if (s.board || s.level < 4 || s.credits < c) return false; s.credits -= c; s.board = { m: 0, l: 0 }; this.emit('board', 1); return true; },
  setBoard(m, l, a) { const b = this.s.board; if (!b) return false; if (m != null) b.m = m; if (l != null) b.l = l; if (a) b.a = a; this.emit('board', 0); return true; },
  boardB() { return this.s.board ? BOARDB : 0; },
  waveAt() { if (!this.ready('pod', 120)) return 0; const v = Math.round(this.huntPay() * .15); this.earn(v); this.s.stats.waves = (this.s.stats.waves || 0) + 1; return v; },
  // Der große Knopf an der Wand: der dritte Druck ist der große Auftritt, alle paar Minuten gibt es etwas dafür
  toyHit(big) { const s = this.s; s.stats.toys = (s.stats.toys || 0) + 1; (s.toy ||= {})[s.room] = 1; if (!big || !this.ready('toy', 150)) return 0; const v = Math.round(this.huntPay() * .3); this.earn(v); return v; },
  petDove() { const s = this.s; s.stats.doves = (s.stats.doves || 0) + 1; if (s.stats.doves === 12 && !this.legHas('l_dove')) this.legGive('l_dove'); if (!this.ready('dove', 90)) return 0; const v = Math.round(this.huntPay() * .2); this.earn(v); return v; },
};

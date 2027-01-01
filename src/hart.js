// Hartstrom: echte Harder Styles von SoundCloud. Die Songs kommen über den offiziellen SoundCloud-Player, der unsichtbar mitläuft
// und in den Einstellungen sichtbar ist. So hört man die Originale, ohne dass fremde Musik im Spiel verteilt wird.
const SC = 'https://w.soundcloud.com', T = n => 'https://api.soundcloud.com/tracks/' + n, P = n => 'https://soundcloud.com/' + n;
export const STILE = {
  hard: { n: 'Hardstyle', bpm: 150, L: [P('scantraxx/sets/hardstyle-gaming'), P('dirtyworkzofficial'), P('scantraxx/sets/hardstyle-classics'), P('dirtyworkzofficial/sets/hardstyle-daily')] },
  raw: { n: 'Rawstyle', bpm: 155, L: [P('officialrebelion'), P('roughstatemusic'), P('gearbox-digital/sets/raw-classics-by-gearbox')] },
  core: { n: 'Hardcore', bpm: 175, L: [P('mastersofhardcore'), P('missk8'), P('angerfistmusic')] },
  up: { n: 'Uptempo', bpm: 205, L: [P('dimitri-k-official'), P('barbaric-uptempo'), P('partyraiserrecordings'), P('lekkerfaces')] },
  slow: { n: 'Slowtempo', bpm: 125, L: [T(2417857395), T(2390433753), T(2344632866), T(2315846525), T(2439832953), T(2268329708), P('lenyhardcore/tsunami-2026-slowtempo-extended-edit'), P('aggressiverecords/move-it-krowdexx-slowtempo'), P('semperfusion/psy-gangnam-style-semperfusion')] },
};
const REIHE = ['hard', 'raw', 'up', 'core', 'slow'], any = L => L[Math.floor(Math.random() * L.length)], now = () => performance.now();
// Nur ganze Lieder: keine 30-Sekunden-Häppchen, keine Zwei-Stunden-Sets
export const gut = s => s && s.policy !== 'SNIP' && s.policy !== 'BLOCK' && (!s.duration || s.duration > 55e3 && s.duration < 480e3);
export const eigen = t => { const m = /^(?:https?:\/\/)?(?:www\.|m\.)?soundcloud\.com\/([\w-]+(?:\/[\w-]+){0,3})\/?(?:[?#].*)?$/i.exec(String(t || '').trim()); return m ? P(m[1]) : ''; };
export class Hart {
  constructor(say) { this.say = say; this.on = false; this.v = .12; this.wahl = 'alle'; this.link = ''; this.i = Math.floor(Math.random() * REIHE.length); this.last = []; this.fail = 0; this.st = 'aus'; this.pos = 0; this.at = 0; addEventListener('message', e => this.hear(e)); }
  send(method, value) { this.f?.contentWindow?.postMessage(JSON.stringify({ method, value }), SC); }
  set(wahl, link) { const w = STILE[wahl] ? wahl : 'alle', l = eigen(link); if (w === this.wahl && l === this.link) return; this.wahl = w; this.link = l; this.src = ''; if (this.on) this.next(); }
  play(on) { if (on === this.on) return; this.on = on; if (!on) { this.send('pause'); this.st = this.now ? 'pause' : 'aus'; return; } if (this.now && this.st === 'pause') { this.send('play'); this.st = 'laden'; this.t = now(); } else this.next(); }
  vol(m) { this.v = Math.min(1, m * (.34 + .66 * m * m)); if (this.ready) this.send('setVolume', Math.round(this.v * 100)); } // die Songs sind sehr laut gemischt, deshalb unten sanft und oben voll
  next() {
    if (!this.on) return; this.now = null; this.st = 'laden'; this.t = now(); this.tried = 0; if (this.link) this.stil = { n: 'Eigene Auswahl', bpm: 150, L: [this.link] }; else { const k = this.wahl === 'alle' ? REIHE[this.i++ % REIHE.length] : this.wahl; this.stil = STILE[k]; }
    const L = this.stil.L, fresh = L.filter(u => !this.last.includes(u)), u = any(fresh.length ? fresh : L); this.last = [u, ...this.last.filter(x => x !== u)].slice(0, 7); if (u === this.src && this.L?.length > 1) return this.pick(); this.load(u);
  }
  load(u) {
    this.src = u; this.ready = false; this.L = null; if (!this.f) { const b = this.box = document.createElement('div'); b.id = 'sc'; const f = this.f = document.createElement('iframe'); f.title = 'SoundCloud'; f.allow = 'autoplay'; f.referrerPolicy = 'origin'; b.append(f); document.body.append(b); }
    this.f.src = `${SC}/player/?url=${encodeURIComponent(u)}&auto_play=false&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false&color=%23e0197d`;
  }
  pick() { const L = this.L.map((s, i) => [s, i]).filter(([s]) => gut(s) && (s.title || this.L.length === 1)), F = L.filter(([s]) => !this.heard?.includes(s.id)), q = any(F.length ? F : L); if (!q) return this.miss(); this.heard = [q[0].id, ...(this.heard || [])].slice(0, 40); if (this.L.length > 1) this.send('skip', q[1]); this.send('setVolume', Math.round(this.v * 100)); this.send('play'); this.t = now(); }
  miss() { if (++this.fail > 4) { this.st = 'weg'; this.t = now(); return; } this.next(); }
  hear(e) {
    if (e.origin !== SC || e.source !== this.f?.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; } const v = d.value;
    if (d.method === 'ready') { if (this.ready) return; this.ready = true; for (const k of ['play', 'pause', 'playProgress', 'finish', 'error']) this.send('addEventListener', k); setTimeout(() => this.send('getSounds'), 350); }
    if (d.method === 'getSounds' && Array.isArray(v) && !this.L) { this.L = v; if (this.on) this.pick(); }
    if (d.method === 'play') { if (!this.on) return this.send('pause'); this.send('getCurrentSound'); this.hand = 0; if (document.activeElement === this.f) setTimeout(() => this.f.blur(), 50); }
    if (d.method === 'pause' && this.on && this.st === 'spielt') { this.st = 'pause'; this.hand = 1; } // von Hand im Player angehalten
    if (d.method === 'getCurrentSound' && v?.title) { const n = { t: v.title, u: v.user?.username || '', l: /^https:\/\/soundcloud\.com\//.test(v.permalink_url) ? v.permalink_url : P(''), s: this.stil.n }; if (n.l !== this.now?.l) { this.now = n; this.say?.(n); } }
    if (d.method === 'playProgress' && this.on) { this.pos = v.currentPosition; this.at = now(); this.st = 'spielt'; this.fail = 0; }
    if (d.method === 'finish' && this.on) this.next(); if (d.method === 'error' && this.on) this.miss();
  }
  tick() { if (!this.on) return; const d = now() - this.t; if (this.st === 'laden' && d > 9000) { if (this.ready && this.L && !this.tried) { this.tried = 1; this.t = now(); this.send('play'); } else if (this.ready && this.L) { this.st = 'klick'; } else this.miss(); } if (this.st === 'weg' && d > 60000) { this.fail = 0; this.next(); } }
  get beat() { return this.st === 'spielt' ? (this.pos + Math.min(1500, now() - this.at)) * this.stil.bpm / 6e4 : 0; }
  get text() { return { laden: 'Sucht den nächsten Song', klick: 'Dein Browser wartet auf einen Klick. Drück im Player unten einmal auf Abspielen.', weg: 'SoundCloud ist gerade nicht erreichbar. Der Sender versucht es gleich noch einmal.', pause: 'Angehalten' }[this.st] || ''; }
  // Der Player liegt über einem Platzhalter in den Einstellungen, sonst läuft er unsichtbar weiter
  dock(slot, clip) { if (!this.box) return; const s = this.box.style; if (!slot) { if (this.shown) { this.shown = 0; this.box.className = ''; s.cssText = ''; } return; } const r = slot.getBoundingClientRect(), c = clip.getBoundingClientRect(); this.shown = 1; this.box.className = 'on'; s.left = r.left + 'px'; s.top = r.top + 'px'; s.width = r.width + 'px'; s.height = r.height + 'px'; s.clipPath = `inset(${Math.max(0, c.top - r.top)}px 0 ${Math.max(0, r.bottom - c.bottom)}px 0)`; }
}
// Kasten in den Einstellungen: Stil, was läuft, eigener Link und der sichtbare Player
export function hartBox(o, h, esc, btn) {
  const n = h?.now, chip = (k, t) => `<button data-a="hstil" data-k="${k}" aria-pressed="${!o.hlink && (o.hstil || 'alle') === k}">${t}</button>`;
  return `<div class="hart"><div class="stn" role="group" aria-label="Stil">${chip('alle', 'Alles gemischt')}${Object.entries(STILE).map(([k, S]) => chip(k, S.n)).join('')}</div><div class="hnow"><div id="hnow">${hartNow(h, esc)}</div>${btn('hnext', '', 'Nächster Song', null, 1, 1)}</div><div id="scslot"></div><label class="hl"><span>Eigene Playlist oder eigener Song</span><input id="hl" type="text" placeholder="https://soundcloud.com/..." value="${esc(o.hlink || '')}" spellcheck="false" autocomplete="off"></label>${btn('hlink', '', 'Übernehmen')}${o.hlink ? ' ' + btn('hstil', 'alle', 'Zurück zur Mischung', null, 1, 1) : ''}<p class="i">Die Songs kommen live von SoundCloud, deshalb braucht dieser Sender Internet.</p></div>`;
}
export const hartNow = (h, esc) => h?.now && h.st !== 'klick' ? `<small>${esc(h.now.s)}</small><b>${esc(h.now.t)}</b><a href="${esc(h.now.l)}" target="_blank" rel="noopener">${esc(h.now.u)} auf SoundCloud</a>` : `<small>Hartstrom</small><b>${esc(h?.text || 'Sucht den nächsten Song')}</b>`;

// Das Radio im Raum: Musik kommt nur von dort. In jedem Raum steht beim ersten Betreten eins bereit, danach gehört es dir wie jedes andere Möbel
export const FUNKPLATZ = {
  radioDa() { return this.s.ents.find(e => e.item === 'd_radio') || null; },
  // Ein ruhiger Platz an der Wand: nah am Arbeitstisch, nie vor einem Rack oder einer Stromquelle
  radioPlatz() {
    const r = this.room, L = [], eng = this.s.ents.filter(e => e.cx != null && e.item !== 'd_radio' && e.kind !== 'tray' && e.kind !== 'gully' && e.kind !== 'hub'), M = this.s.mess || [];
    for (let x = 1; x < r.w; x++) for (let z = 0; z < r.d; z++) { const rot = z === 0 ? 0 : z === r.d - 1 ? 2 : x === r.w - 1 ? 3 : -1; if (rot < 0 || !this.canPlace('d_radio', x, z, rot)) continue; let d = 9; for (const e of eng) d = Math.min(d, Math.max(Math.abs(e.cx + .5 - x), Math.abs(e.cz + .5 - z))); if (d < 1.6) continue; L.push([Math.hypot(x - 3, z - r.d * .4) + (d < 2.6 ? 3 : 0) + (rot === 2 && Math.abs(x * .6 + .3 - Math.min(r.w * .3 + .4, 7)) < 1.9 ? 6 : 0) + (M.some(m => Math.hypot(m.cx - x, m.cz - z) < 1.5) ? 4 : 0), x, z, rot]); }
    return L.sort((a, b) => a[0] - b[0])[0]?.slice(1) || null;
  },
  // Stellt das Radio einmal je Raum hin. Steht schon eins da oder ist es im Gepäck, bleibt alles, wie es ist
  radioHin() {
    const s = this.s, R = s.radR ||= []; if (s.fremd || R.includes(s.room)) return null; R.push(s.room); if (this.radioDa() || s.inv.d_radio) return null;
    const q = this.radioPlatz(); s.inv.d_radio = 1; if (!q) { this.emit('inv'); return null; } return this.place('d_radio', ...q);
  },
};

// The Testing Chamber's instruments: what a fighter does per second, how long a move takes, and what each power is for.
// It only ever watches. Nothing here changes how the match behaves.
import { ARTS, ENERGY } from '../game/arts.js';
const UIF = '"Bahnschrift","DIN Alternate","Roboto Condensed","Arial Narrow",system-ui,sans-serif';
/** Break a line so that it fits. Kept, because measuring text sixty times a second is wasteful. */
const folds = new Map(); const fold = (g, t, w) => { const k = t + w; if (!folds.has(k)) { const out = ['']; for (const word of t.split(' ')) { const s = out.at(-1) ? out.at(-1) + ' ' + word : word; if (g.measureText(s).width > w && out.at(-1)) out.push(word); else out[out.length - 1] = s; } if (folds.size > 120) folds.clear(); folds.set(k, out); } return folds.get(k); };
export class Lab {
  constructor(back, label = 'Back to the bench') { this.back = back; this.label = label; this.on = true; this.clear(); }
  clear() { this.hits = []; this.best = [0, 0]; this.top = 0; this.mv = null; this.key = null; this.n = 0; this.was = 0; this.dps = 0; }
  /** Once per step, before the events are forgotten. */
  watch(m) {
    const f = m.f[0], d = m.stats[0].dmg; this.n++; if (d > this.was) this.hits.push([this.n, d - this.was]); this.was = d;
    while (this.hits.length && this.hits[0][0] < this.n - 180) this.hits.shift(); this.dps = this.hits.reduce((a, h) => a + h[1], 0) / 3; this.top = Math.max(this.top, this.dps); if (f.combo > this.best[0] || f.combo === this.best[0] && f.comboDmg > this.best[1]) this.best = [f.combo, f.comboDmg];
    if (f.mv && f.mvKey !== this.key) { const q = f.mv; this.mv = { name: q.name || { l: 'Light', h: 'Heavy', a: 'Air' }[f.mvKey[0]] || f.mvKey, s: q.s, a: q.a, r: q.r }; } this.key = f.mv ? f.mvKey : null;
  }
  draw(g, r, m) {
    if (!this.on || m.cine || r.cam.bars > .3) return; const H = r.hud, f = m.f[0], T = (t, x, y, s, c, al = 'left') => H.text(g, t, x, y, s, c, al, 0, UIF), W = 268, x = r.VW - W - 22, y = 132, touch = document.body.classList.contains('touching'); g.save(); g.setTransform(r.res, 0, 0, r.res, 0, 0);
    const P = f.c.spec?.power, L = [['Special', f.c.moves.s1, P ? ARTS[P.s1].note : f.c.notes?.s1], ['Guard + special', f.c.moves.s2, P ? ARTS[P.s2].note : f.c.notes?.s2], ['Ultimate', f.c.moves.ult, P ? ARTS[P.ult].note : f.c.notes?.ult]]; g.font = `600 13px ${UIF}`;
    g.fillStyle = 'rgba(5,6,16,.74)'; g.beginPath(); g.moveTo(x + 12, y); g.lineTo(x + W, y); g.lineTo(x + W, y + 116); g.lineTo(x, y + 116); g.fill(); g.fillStyle = f.color; g.fillRect(x + W - 3, y, 3, 116);
    const q = this.mv; T('Damage per second', x + 18, y + 24, 14, '#aab0ca'); T(`${this.dps.toFixed(1)}`, x + 176, y + 24, 17, '#ffffff', 'right'); T(`best ${this.top.toFixed(1)}`, x + W - 14, y + 24, 13, '#aab0ca', 'right');
    T('Longest string', x + 18, y + 48, 14, '#aab0ca'); T(`${this.best[0]} ${this.best[0] === 1 ? 'hit' : 'hits'}`, x + 176, y + 48, 17, '#ffffff', 'right'); T(`${this.best[1].toFixed(0)} dmg`, x + W - 14, y + 48, 13, '#aab0ca', 'right');
    T('Energy', x + 18, y + 72, 14, '#aab0ca'); T(`${Math.floor(f.energy)} / ${f.eMax}`, x + 176, y + 72, 17, '#ffffff', 'right'); T(f.cd > 0 ? `${(f.cd / 60).toFixed(1)}s` : 'ready', x + W - 14, y + 72, 13, f.cd > 0 ? '#aab0ca' : '#9dffb0', 'right');
    T(q ? q.name : 'Last move', x + 18, y + 98, 15, q ? f.light : '#aab0ca'); if (q && q.s !== undefined) T(`${q.s} / ${q.a ?? 0} / ${q.r ?? 0} frames`, x + W - 14, y + 98, 13, '#ffffff', 'right');
    if (!touch) { let yy = y + 146; g.fillStyle = 'rgba(5,6,16,.6)'; g.fillRect(x, y + 124, W, this.tall || 0); for (const [k, mv, note] of L) { if (!mv) continue; T(k, x + 18, yy, 12, '#aab0ca'); T(mv.name, x + 18, yy + 18, 16, '#ffffff'); T(mv.cost ? `${mv.cost / 100} ${mv.cost > 100 ? 'bars' : 'bar'}` : mv.cd ? `${(mv.cd / 60).toFixed(1)}s` : '', x + W - 14, yy + 18, 13, f.light, 'right'); let n = 0; if (note) { g.font = `600 13px ${UIF}`; for (const s of fold(g, note, W - 40)) { T(s, x + 18, yy + 36 + n * 16, 13, '#c3c8dc'); n++; } } yy += 46 + n * 16; } if (P) T(`${ENERGY[P.energy].name}: ${ENERGY[P.energy].trait.toLowerCase()}`, x + 18, yy, 13, f.light); this.tall = yy - y - 124 + (P ? 12 : -14); }
    g.restore();
  }
}

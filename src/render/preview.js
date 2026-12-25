// A small looping stage used by the combo library: the real engine performs the combo, so it is never out of date.
import { Match } from '../game/match.js';
import { Runner } from '../game/combos.js';
import { dress, stepLook, drawFighter, drawTrail, drawGhosts } from './rig.js';
import { star, glow } from './sprites.js';
import { Fx } from './fx.js';
import { rgba } from '../game/characters.js';
export class Preview {
  constructor(cv, id, skin, route) { this.cv = cv; this.g = cv.getContext('2d'); this.id = id; this.skin = skin; this.fx = new Fx(); this.fx.level = .6; this.set(route); }
  set(route) { this.route = route; const m = this.m = new Match({ p1: { id: this.id, skin: this.skin }, p2: { id: this.id === 'titan' ? 'phantom' : 'titan', skin: 2 }, mode: 'training' }); m.setPhase('fight'); m.events.length = 0; m.f.forEach((f, i) => { f.place(i ? 95 : -95, 0); f.snap(f.L.idle); dress(f); }); m.f[0].energy = 300; this.run = new Runner(route); this.fx.clear(); this.t = 0; this.end = 0; this.x = 0; this.y = 0; this.marks = []; this.step0 = 0; }
  step() {
    const m = this.m, [a, b] = m.f; this.t++; if (this.run.i !== this.told) { this.told = this.run.i; this.onstep?.(this.told); } m.step(this.t > 26 ? this.run.think(a, b) : {}, {}); for (const e of m.events) if (e[0] === 'hit') this.marks.push({ x: e[2], y: e[3], life: 9, p: e[5] }); else if (e[0] === 'erupt') this.fx.erupt(e[1]); else if (e[0] === 'pop' && e[1].kind === 'art') this.fx.ring(e[1].x, e[1].y, e[1].r * 2, e[1].light, 14); this.fx.step(); for (const s of m.shots) this.fx.shotTrail(s); m.events.length = 0; for (const f of m.f) stepLook(f, true, m.stop > 0);
    for (const q of this.marks) q.life--; this.marks = this.marks.filter(q => q.life > 0); this.x += ((a.x + b.x) / 2 - this.x) * .12; this.y += (Math.min(0, Math.min(a.y, b.y) + 60) * .7 - this.y) * .12; if ((this.run.done || this.run.failed) && !a.mv && !a.combo && ++this.end > 34 || this.t > 900) this.set(this.route);
  }
  draw() {
    const g = this.g, W = this.cv.width, H = this.cv.height, k = H / 400, c = this.m.f[0]; g.setTransform(1, 0, 0, 1, 0, 0); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#0b0d1f'); q.addColorStop(1, rgba(c.color, .28)); g.fillStyle = '#0b0d1f'; g.fillRect(0, 0, W, H); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.setTransform(k, 0, 0, k, W / 2 - this.x * k, H * .88 - this.y * k); g.fillStyle = 'rgba(5,6,13,.85)'; g.fillRect(this.x - 900, 2, 1800, 400); g.fillStyle = rgba(c.color, .5); for (let i = -9; i < 10; i++) g.fillRect(i * 120 - 2, 2, 4, 7); g.fillRect(this.x - 900, 0, 1800, 2);
    for (const f of this.m.f) { if (f.hidden) continue; const w = Math.max(24, 70 + f.y * .13); g.globalAlpha = .6; g.drawImage(glow(f.color), f.x - w * 1.6, -12, w * 3.2, 26); g.globalAlpha = 1; }
    const o = this.m.f[1].mv ? this.m.f : [this.m.f[1], this.m.f[0]]; const fx = this.fx, m = this.m; fx.under(g); for (const f of o) drawGhosts(g, f); fx.pillars(g, m.pillars, 1, this.t); for (const f of o) { drawTrail(g, f); drawFighter(g, f, 1, 1); } fx.shots(g, m.shots, 1, this.t); fx.zones(g, m.zones, 1, this.t); fx.draw(g, 1);
    g.globalCompositeOperation = 'lighter'; for (const s of this.marks) { const z = (60 + s.p * 110) * (.6 + s.life / 18); g.globalAlpha = s.life / 9; g.drawImage(star(c.color, '#fff1c0'), s.x - z / 2, s.y - z / 2, z, z); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}

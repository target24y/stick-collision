// Pooled particles, shockwaves, projectiles and hazards.
import { glow, smoke, star, shell, ring } from './sprites.js';
import { bolt } from './rig.js';
import { POWERS, shedShot, drawShot, drawPillar, drawField, shedField, eruptArt } from './powers.js';
import { mix, rgba } from '../game/characters.js';
const TAU = Math.PI * 2, R = Math.random, MAX = 420;
export class Fx {
  constructor() { this.p = []; this.pool = []; this.rings = []; this.stars = []; this.cracks = []; this.arcs = []; this.marks = []; this.level = 1; }
  clear() { this.pool.push(...this.p); this.p.length = 0; this.rings.length = this.stars.length = this.cracks.length = this.arcs.length = this.marks.length = 0; }
  add(kind, x, y, vx, vy, life, size, color, grav = 0, drag = .96) {
    if (this.p.length >= MAX * this.level) return; const q = this.pool.pop() || {};
    q.kind = kind; q.x = q.px = x; q.y = q.py = y; q.vx = vx; q.vy = vy; q.life = q.max = life; q.size = size; q.color = color; q.grav = grav; q.drag = drag; q.rot = R() * TAU; q.vr = (R() - .5) * .3; this.p.push(q);
  }
  burst(kind, n, x, y, dir, sp, life, size, color, grav, spread = 1.1) { n = Math.ceil(n * this.level); for (let i = 0; i < n; i++) { const a = dir + (R() - .5) * 2 * spread, v = sp * (.35 + R() * .8); this.add(kind, x, y, Math.cos(a) * v, Math.sin(a) * v, life * (.6 + R() * .6), size * (.6 + R() * .7), color, grav); } }
  ring(x, y, r, color, life = 18, flat = 1, w = 9) { this.rings.push({ x, y, r, color, life, max: life, flat, w }); }
  /** A drawing of somebody's own that lasts a while: paint(g, how far through it is 0..1, clock); behind puts it at everybody's back. */
  mark(life, paint, behind) { this.marks.push({ life, max: life, paint, behind }); }
  star(x, y, size, color, light, life = 9) { this.stars.push({ x, y, size, spr: star(color, light), life, max: life, rot: R() * TAU }); }
  crack(x, color, size = 1) { if (this.cracks.length > 8) this.cracks.shift(); const L = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R() * .5, l = (50 + R() * 60) * size; L.push([Math.cos(a) * l * .45, Math.sin(a) * l * .1, Math.cos(a + .2) * l, Math.sin(a + .2) * l * .22]); } this.cracks.push({ x, color, L, life: 150, max: 150 }); }
  hit(x, y, dir, pow, att, kind) {
    const F = att.c.spec?.style.finish, lv = this.level; if (F) this.level *= { clean: .55, wild: 1.6 }[F] || 1; this.strike(x, y, dir, pow, att, kind); this.level = lv; if (F === 'sharp') for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; this.add('streak', x, y, Math.cos(a) * 26, Math.sin(a) * 26, 12, 3.6, att.tint[1], 0, .9); } if (F === 'clean') this.ring(x, y, 34 + pow * 60, att.tint[1], 14, 1, 4);
  }
  strike(x, y, dir, pow, att, kind) {
    const c = att.color, l = att.light, a = dir > 0 ? 0 : Math.PI;
    this.star(x, y, 84 + pow * 130, pow > .55 ? '#ff8a1e' : c, '#fff1c0', 6 + pow * 4); this.ring(x, y, 40 + pow * 90, l, 12 + pow * 6);
    this.burst('spark', 6 + pow * 16, x, y, a - .15, 13 + pow * 15, 20, 3.4, '#ffe9a8', .35, .95); this.burst('spark', 4 + pow * 6, x, y, a + Math.PI, 9, 14, 2.6, l, .2, 1.2); this.burst('glow', 3 + pow * 6, x, y, a, 7, 26, 13, c, -.02, 1.6);
    this.element(att.c.fam || att.c.element, x, y, a, pow, att.tint[0], att.tint[1]);
  }
  element(el, x, y, a, pow, c, l) {
    if (POWERS[el]) { POWERS[el].burst(this, x, y, a, pow, c, l); return; }
    if (el === 'ice') this.burst('shard', 6 + pow * 10, x, y, a - .3, 11, 34, 11, l, .5, 1.1); else if (el === 'earth') this.burst('rock', 4 + pow * 9, x, y + 10, a - .6, 12, 40, 11, '#5b3a24', .6, 1); else if (el === 'dark') this.burst('smoke', 5 + pow * 6, x, y, a, 5, 34, 50, c, -.05, 1.8);
    else if (el === 'fire') this.burst('flame', 9 + pow * 12, x, y, a - .4, 8, 30, 26, '#ff7a1e', -.22, 1.2); else if (el === 'volt') for (let i = 0; i < 3; i++) this.arc(x, y, x + (R() - .5) * 200, y + (R() - .5) * 200, l, 8); else this.burst('streak', 5, x, y, a, 24, 12, 3, l, 0, .3);
  }
  arc(x, y, x2, y2, c, life = 8, w = 3) { this.arcs.push({ a: [x, y], b: [x2, y2], c, life, max: life, w }); }
  /** Bake every sprite a match can need up front, so the first big hit never causes a hitch. */
  warm(list) { const base = ['#ffffff', '#ff8a1e', '#ff7a1e', '#ffd25a', '#ff6a1e', '#ff5a1e', '#ffb03a', '#ffc04a', '#b9b3cf', '#8a6a52', '#9fe9ff', '#dfe9ff']; for (const c of base) { glow(c); smoke(c); ring(c); } star('#ff8a1e', '#fff1c0'); star('#ffffff', '#ffffff'); for (const f of list) { for (const c of [f.color, f.light, ...(f.tint || [])]) { glow(c); smoke(c); ring(c); } star(f.color, f.light); star(f.color, '#fff1c0'); star(f.color, '#ffffff'); shell(f.color, '#ffd27a'); } }
  step() {
    const p = this.p; for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; q.px = q.x; q.py = q.y; q.x += q.vx; q.y += q.vy; q.vx *= q.drag; q.vy = q.vy * q.drag + q.grav; q.rot += q.vr; if (q.y > 0 && q.grav > 0) { q.y = 0; q.vy *= -.35; q.vx *= .7; } if (--q.life <= 0) { this.pool.push(q); p[i] = p[p.length - 1]; p.pop(); } }
    for (const L of [this.rings, this.stars, this.cracks, this.arcs, this.marks]) for (let i = L.length - 1; i >= 0; i--) if (--L[i].life <= 0) L.splice(i, 1);
  }
  under(g) { for (const q of this.marks) if (q.behind) { q.paint(g, 1 - q.life / q.max, q.max - q.life); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } for (const c of this.cracks) { const k = c.life / c.max; g.globalAlpha = Math.min(1, k * 1.6); for (const [w, col] of [[7, '#0a0508'], [2.4, c.color]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const l of c.L) { g.moveTo(c.x, 4); g.lineTo(c.x + l[0], 4 + l[1]); g.lineTo(c.x + l[2], 4 + l[3]); } g.stroke(); } } g.globalAlpha = 1; }
  draw(g, a) {
    for (const q of this.p) { if (q.kind !== 'rock' && q.kind !== 'shard' && q.kind !== 'dust' && q.kind !== 'blot' && q.kind !== 'petal') continue; const k = q.life / q.max, x = q.px + (q.x - q.px) * a, y = q.py + (q.y - q.py) * a;
      if (q.kind === 'dust') { const s = q.size * (1.6 - k * .8); g.globalAlpha = k * .5; g.drawImage(smoke(q.color), x - s, y - s, s * 2, s * 2); continue; }
      const c = Math.cos(q.rot) * q.size, s = Math.sin(q.rot) * q.size; g.globalAlpha = Math.min(1, k * 2); g.fillStyle = q.color; g.beginPath(); if (q.kind === 'blot') { g.ellipse(x, y, q.size * (.5 + k * .6), q.size * (.35 + k * .4), Math.atan2(q.vy, q.vx), 0, TAU); g.fill(); continue; } if (q.kind === 'petal') { g.ellipse(x, y, q.size, q.size * (.25 + .35 * Math.abs(Math.sin(q.rot * 3))), q.rot, 0, TAU); g.fill(); continue; } if (q.kind === 'shard') { g.moveTo(x + c * 1.7, y + s * 1.7); g.lineTo(x - s * .5, y + c * .5); g.lineTo(x - c, y - s); g.lineTo(x + s * .5, y - c * .5); } else { g.moveTo(x + c, y + s); g.lineTo(x - s, y + c); g.lineTo(x - c * .8, y - s * .8); g.lineTo(x + s * .7, y - c * .9); } g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    for (const q of this.p) { const k = q.life / q.max, x = q.px + (q.x - q.px) * a, y = q.py + (q.y - q.py) * a;
      if (q.kind === 'spark' || q.kind === 'streak') { const m = q.kind === 'streak' ? 3.4 : 1.7; g.globalAlpha = Math.min(1, k * 1.8); g.strokeStyle = q.color; g.lineWidth = q.size * k + .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - q.vx * m, y - q.vy * m); g.stroke(); }
      else if (q.kind === 'glow' || q.kind === 'flame' || q.kind === 'smoke') { const s = q.size * (q.kind === 'smoke' ? 1.7 - k : q.kind === 'flame' ? .4 + k * .8 : k + .2); g.globalAlpha = q.kind === 'smoke' ? k * .5 : Math.min(1, k * 1.4); g.drawImage(q.kind === 'smoke' ? smoke(q.color) : glow(q.kind === 'flame' && k > .6 ? '#ffd25a' : q.color), x - s, y - s, s * 2, s * 2); } }
    for (const r of this.rings) { const k = 1 - (r.life - a) / r.max, e = 1 - (1 - k) ** 3; g.globalAlpha = Math.max(0, 1 - k); const z = r.r * e * 1.2; g.drawImage(ring(r.color), r.x - z, r.y - z * r.flat, z * 2, z * 2 * r.flat); }
    for (const s of this.stars) { const k = (s.life - a) / s.max, z = s.size * (1.15 - k * .35); if (k <= 0) continue; g.globalAlpha = Math.min(1, k * 1.5); g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.drawImage(s.spr, -z / 2, -z / 2, z, z); g.restore(); }
    for (const q of this.marks) if (!q.behind) { q.paint(g, 1 - (q.life - a) / q.max, q.max - q.life + a); g.globalCompositeOperation = 'lighter'; }
    for (const q of this.arcs) { g.globalAlpha = q.life / q.max; bolt(g, q.a, q.b, q.c, q.w, 22); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // ---- projectiles, pillars, zones ----
  shotTrail(s) {
    if (s.kind === 'art') { shedShot(this, s); return; } const c = s.color, b = -Math.sign(s.vx);
    if (s.kind === 'fire') { this.add('flame', s.x + b * 10, s.y + (R() - .5) * 30, b * 2, -1 - R(), 20, 26, '#ff6a1e', -.05); } else if (s.kind === 'bolt') { if (s.age % 2) this.add('spark', s.x, s.y + (R() - .5) * 24, b * 4, (R() - .5) * 6, 12, 2.6, s.light); }
    else if (s.kind === 'shard') this.add('glow', s.x, s.y, b, 0, 18, 11, c); else if (s.kind === 'zero') { this.add('smoke', s.x + b * 20, s.y + (R() - .5) * 110, b * 2, -.4, 30, 60, c); this.add('shard', s.x, s.y + (R() - .5) * 120, b * 3, -2, 26, 8, s.light, .3); }
    else if (s.kind === 'quake') { this.add('rock', s.x, -4, (R() - .5) * 5, -7 - R() * 7, 28, 11, '#5b3a24', .7); this.add('dust', s.x, -8, 0, -1, 28, 32, '#8a6a52'); this.add('flame', s.x, -14, 0, -2.4, 16, 26, c); }
  }
  shots(g, list, a, t) {
    for (const s of list) { const x = s.px + (s.x - s.px) * a, y = s.py + (s.y - s.py) * a, d = Math.sign(s.vx), G = (r, c, al = 1) => { g.globalAlpha = al; g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); };
      if (s.kind === 'art') { drawShot(g, s, x, y, t); continue; }
      if (s.kind === 'shard') { g.fillStyle = s.light; g.strokeStyle = s.color; g.lineWidth = 5; g.beginPath(); g.moveTo(x + d * 36, y); g.lineTo(x - d * 6, y - 10); g.lineTo(x - d * 26, y); g.lineTo(x - d * 6, y + 10); g.closePath(); g.stroke(); g.fill(); g.globalCompositeOperation = 'lighter'; G(46, s.color, .6); }
      else { g.globalCompositeOperation = 'lighter';
        if (s.kind === 'fire') { G(82, '#ff5a1e'); G(46, '#ffb03a'); G(24, '#ffffff'); } else if (s.kind === 'bolt') { G(64, s.color); G(28, '#ffffff'); g.globalAlpha = 1; for (let i = 0; i < 3; i++) bolt(g, [x - d * 62, y + (i - 1) * 14], [x + d * 28, y], i ? s.color : s.light, 3, 15, 5); }
        else if (s.kind === 'zero') { G(210, s.color, .9); G(100, s.light, .9); g.globalAlpha = .9; g.strokeStyle = s.light; g.lineWidth = 4; for (let i = 0; i < 3; i++) { const q = t * .05 * (i % 2 ? -1 : 1) + i, r = 42 + i * 20; g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(q + k * TAU / 6) * r, y + Math.sin(q + k * TAU / 6) * r); g.stroke(); } }
        else if (s.kind === 'quake') { g.globalAlpha = .9; g.drawImage(glow(s.color), x - 70, -60, 140, 110); } }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  }
  pillars(g, list, a, t) {
    for (const p of list) { if (p.kind === 'art') { drawPillar(g, p, a, t); continue; } const age = p.age + a - p.delay, x = p.x;
      if (age < 0) { const k = Math.min(1, p.age / p.delay); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + k * .5; g.drawImage(glow(p.color), x - p.r * 1.3, -14, p.r * 2.6, 34); g.strokeStyle = p.light; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, 3, p.r * (1.5 - k * .5), 9, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; continue; }
      const up = Math.min(1, age / 4), fade = Math.max(0, 1 - Math.max(0, age - 16) / 18), h = p.h * (1 - (1 - up) ** 2);
      if (p.kind === 'thunder') { g.globalCompositeOperation = 'lighter'; const f = Math.max(0, 1 - age / 16); if (f > 0) { g.globalAlpha = f; g.drawImage(glow(p.color), x - 90, -720, 180, 800); for (let i = 0; i < 3; i++) bolt(g, [x + (i - 1) * 60, -740], [x, 0], i ? p.color : '#ffffff', i ? 4 : 7, 34, 11); } g.globalAlpha = f; g.drawImage(glow(p.light), x - 110, -46, 220, 70); }
      else if (p.kind === 'ice' || p.kind === 'rock') { g.globalAlpha = Math.min(1, fade * 2); const ice = p.kind === 'ice', seedy = [[-.6, .62, -.28], [.62, .7, .26], [0, 1, .04]]; g.lineJoin = 'round';
        for (const [o, k, l] of seedy) { const w = p.r * (ice ? .42 : .55), H = h * k, bx = x + o * p.r, tx = bx + l * H; const q = g.createLinearGradient(0, -H, 0, 0); q.addColorStop(0, ice ? '#ffffff' : p.color); q.addColorStop(.35, ice ? p.color : '#5b3118'); q.addColorStop(1, ice ? '#0d3a5c' : '#150a07'); g.fillStyle = q; g.strokeStyle = ice ? p.light : p.color; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - w, 4); g.lineTo(tx - w * .5, -H * .7); g.lineTo(tx, -H); g.lineTo(tx + w * .45, -H * .62); g.lineTo(bx + w, 4); g.closePath(); g.stroke(); g.fill(); g.globalAlpha *= .8; g.beginPath(); g.moveTo(tx, -H); g.lineTo(bx + w * .1, 2); g.lineWidth = 1.6; g.stroke(); g.globalAlpha = Math.min(1, fade * 2); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade * .6; g.drawImage(glow(p.color), x - p.r * 1.6, -h * .8, p.r * 3.2, h); }
      else if (p.kind === 'hands') { g.globalAlpha = Math.min(1, fade * 1.6); g.lineCap = 'round'; g.lineJoin = 'round';
        for (let i = 0; i < 4; i++) { const o = (i - 1.5) * p.r * .55, H = h * (.72 + .28 * Math.sin(i * 2.1 + 1)), sw = Math.sin(age * .3 + i) * 14, tx = x + o * .5 + sw, P = new Path2D(); P.moveTo(x + o * 1.3, 6); P.bezierCurveTo(x + o * 1.7, -H * .4, x + o * .2 + sw, -H * .55, tx, -H); for (const [w, c] of [[25, p.color], [19, '#0a0312']]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(P); } for (const k of [-1, 0, 1]) for (const [w, c] of [[9, p.color], [5, '#0a0312']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(tx, -H); g.quadraticCurveTo(tx + k * 20, -H - 14, tx + k * 13 + (x - tx) * .3, -H - 36); g.stroke(); } }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade * .8; g.drawImage(glow(p.color), x - p.r * 2, -60, p.r * 4, 90); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  zones(g, list, a, t) {
    for (const z of list) { if (z.kind === 'art') { drawField(g, z, a, t); if (z.age % 2) shedField(this, z); continue; } if (z.kind !== 'nova') continue; const k = (z.age + a) / z.life, r = z.r; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 1 - k * k); g.drawImage(shell(z.color, '#ffd27a'), z.x - r * 1.05, z.y - r * 1.05, r * 2.1, r * 2.1); g.drawImage(glow('#ff5a1e'), z.x - r * 1.35, z.y - r * 1.35, r * 2.7, r * 2.7); g.drawImage(glow('#ffc04a'), z.x - r * .85, z.y - r * .85, r * 1.7, r * 1.7); g.drawImage(glow('#ffffff'), z.x - r * .4, z.y - r * .4, r * .8, r * .8);
      g.strokeStyle = z.light; g.lineWidth = 12 * (1 - k) + 2; g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (z.age % 2) { const q = R() * TAU; for (let i = 0; i < 3; i++) this.add('flame', z.x + Math.cos(q + i * 2.1) * r, z.y + Math.sin(q + i * 2.1) * r, Math.cos(q + i * 2.1) * 4, Math.sin(q) * 4 - 2, 24, 40, '#ff6a1e', -.1); } }
  }
  erupt(p) { if (p.kind === 'art') { eruptArt(this, p); return; } const c = p.color; this.ring(p.x, 0, p.r * 2, p.light, 16, .25, 7); if (p.kind === 'ice') { this.burst('shard', 9, p.x, -20, -1.57, 13, 36, 11, p.light, .55, .9); } else if (p.kind === 'rock') { this.burst('rock', 9, p.x, -10, -1.57, 15, 46, 14, '#6b4226', .7, .8); this.burst('dust', 4, p.x, -10, -1.57, 4, 40, 55, '#8a6a52', -.02, 1.4); this.burst('flame', 5, p.x, -10, -1.57, 9, 26, 32, c, -.05, .7); this.crack(p.x, c); } else if (p.kind === 'hands') this.burst('smoke', 7, p.x, -10, -1.57, 6, 36, 55, c, -.05, 1.1); else { this.burst('spark', 16, p.x, -6, -1.57, 17, 22, 3.4, p.light, .5, 1.2); this.star(p.x, -16, 260, c, p.light, 9); this.crack(p.x, c, .8); } }
}
export const tint = (c, a) => rgba(c, a);
export { mix };

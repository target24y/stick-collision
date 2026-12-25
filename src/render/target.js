// TARGET, drawn. Obsidian body, thin gold line, a half-mantle with a night sky for a lining, and one violet light where
// a heart would be. His power is geometry: points, lines and six coloured lights that agree with each other.
import { CHARS, mix, rgba } from '../game/characters.js';
import { SIX } from '../game/target.js';
import { WIN } from '../game/scenes.js';
import { lend } from './powers.js';
import { KIND } from './domain.js';
import { glow, smoke, ring, canvas, memo } from './sprites.js';
import { sigilSprite } from './emblem.js';
import { tune } from '../core/audio.js';
const TAU = Math.PI * 2, R = Math.random, UP = -Math.PI / 2, GOLD = '#f1c56a', PALE = '#fff2cf', SEAL = { sym: 'seventh', frame: 'none' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out3 = u => 1 - (1 - clamp(u)) ** 3, back = u => { u = clamp(u); return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };
const add = g => { g.globalCompositeOperation = 'lighter'; }, over = g => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
const spr = (g, s, x, y, w, h = w, a = 1) => { g.globalAlpha = a; g.drawImage(s, x - w, y - h, w * 2, h * 2); g.globalAlpha = 1; };
const gem = (g, x, y, a, b) => { g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.closePath(); };
const line = (g, a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
/** The seal: a ring in six pieces that never quite closes. n of them can be lit in the colour of their Current. */
const seal = (g, x, y, r, a, w, c, n = 0, flat = 1) => { g.lineWidth = w; for (let i = 0; i < 6; i++) { g.strokeStyle = i < n ? SIX[i] : c; g.beginPath(); g.ellipse(x, y, r, r * flat, 0, a + i * TAU / 6 + .13, a + (i + 1) * TAU / 6 - .13); g.stroke(); } };
/** A sheet of light with an edge: what every one of his straight lines is made of. */
const beam = (g, x, y0, y1, w, c, l, a = 1) => { const q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, rgba(c, 0)); q.addColorStop(.38, rgba(c, .35)); q.addColorStop(.5, l); q.addColorStop(.62, rgba(c, .35)); q.addColorStop(1, rgba(c, 0)); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - w, y0, w * 2, y1 - y0); g.globalAlpha = 1; };
// ---- the energy ----
lend('convergence', {
  snd: ['shine', 'zero'], quiet: 1,
  core(g, r, t, c, l) { add(g); spr(g, glow(c), 0, 0, r * 2.4, r * 2.4, .8); over(g); g.save(); g.rotate(t * .03); add(g); seal(g, 0, 0, r * 1.5, 0, Math.max(1.4, r * .08), l); over(g); g.restore(); const k = Math.cos(t * .07); g.fillStyle = mix(c, '#120824', .55); gem(g, 0, 0, r * .72, r * 1.08); g.fill(); g.fillStyle = l; g.beginPath(); g.moveTo(0, -r * 1.08); g.lineTo(r * .72 * k, 0); g.lineTo(0, r * 1.08); g.closePath(); g.fill(); g.strokeStyle = GOLD; g.lineWidth = Math.max(1.6, r * .1); g.lineJoin = 'round'; gem(g, 0, 0, r * .72, r * 1.08); g.stroke(); },
  spike(g, w, h, u, t, c, l) { add(g); beam(g, 0, -h, 4, w, c, l, .9); over(g); },
  burst(fx, x, y, a, p, c, l) { const n = p > .7 ? 12 : 6; for (let i = 0; i < n; i++) { const q = a + i * TAU / n, v = 13 + p * 13; fx.add('streak', x + Math.cos(q) * 14, y + Math.sin(q) * 14, Math.cos(q) * v, Math.sin(q) * v, 15, 3.2, i % 2 ? GOLD : l, 0, .9); } fx.star(x, y, 90 + p * 110, c, '#ffffff', 9); fx.ring(x, y, 46 + p * 70, GOLD, 16, 1, 5); if (p > .5) fx.burst('glow', 4 + p * 5, x, y, a, 7, 30, 9, l, -.01, 3); },
  mote(fx, x, y, c, l) { fx.add('glow', x, y, (R() - .5) * .5, -.5, 32, 6, R() < .4 ? GOLD : l); },
  field: {
    /** The point that listens. A plumb line shows where it stands, three pips show how many answers it has left. */
    node(g, z, P, t, a) {
      const n = z.age + a, inn = back(n / 12), out = z.gone ? clamp((z.life - n) / 18) : clamp((z.life - n) / 22), k = inn * out, x = z.x, y = z.y + Math.sin(t * .045) * 4, hot = z.lit / 16, c = z.color, l = z.light; if (k <= .01) return;
      add(g); g.globalAlpha = .5 * out; g.strokeStyle = GOLD; g.lineWidth = 1.4; g.setLineDash([3, 9]); g.lineDashOffset = -t * .4; g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x, -4); g.stroke(); g.setLineDash([]); g.globalAlpha = .8 * out; seal(g, x, 2, 46 * k, t * .012, 2, GOLD, 0, .16);
      const r = 44 * k * (1 + hot * .5); g.globalAlpha = .9 * out; seal(g, x, y, r, -t * .017, 2.4 + hot * 3, l); g.globalAlpha = .45 * out; seal(g, x, y, r * 1.34, t * .011, 1.4, GOLD); over(g);
      g.globalAlpha = out; g.save(); g.translate(x, y); P.core(g, (15 + hot * 9) * k, t, c, l); g.restore(); add(g); for (let i = 0; i < Math.min(3, z.left); i++) { const q = UP + (i - 1) * .5, px = x + Math.cos(q) * r * 1.62, py = y + Math.sin(q) * r * 1.62; g.fillStyle = PALE; g.globalAlpha = out; gem(g, px, py, 4, 6.5); g.fill(); }
      if (z.at && z.lit > 0) { const [ex, ey] = z.at, u = z.lit / 16, dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = 15 * u * u; g.globalAlpha = 1; g.fillStyle = l; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * .5 + nx * w, y + dy * .5 + ny * w); g.lineTo(ex, ey); g.lineTo(x + dx * .5 - nx * w, y + dy * .5 - ny * w); g.fill(); line(g, [x - dx * .12, y - dy * .12], [ex + dx * .3, ey + dy * .3], 3 * u, '#ffffff'); g.globalAlpha = u; seal(g, ex, ey, 70 * (1.3 - u), t * .1, 4 * u, GOLD); }
      over(g);
    },
    /** The line he took. It opens like a cut in the picture, then the two sides come back together. */
    path(g, z, P, t, a) {
      const n = z.age + a, x0 = z.a, x1 = z.b, d = Math.sign(x1 - x0) || 1, u = out3(n / 5), shut = n < z.shut ? 0 : 1, gap = shut ? 0 : 46 * Math.sin(Math.min(1, n / 6) * 1.57) * (1 - Math.max(0, (n - 9) / (z.shut - 9)) ** 3), f = shut ? clamp(1 - (n - z.shut) / 22) : 1, X = x0 + (x1 - x0) * u, y = z.y, m = (x0 + X) / 2; if (f <= 0) return;
      if (!shut && gap > 1) { g.globalAlpha = .82; g.fillStyle = '#0a0418'; g.beginPath(); g.moveTo(x0 - d * 20, y); g.lineTo(m, y - gap); g.lineTo(X + d * 20, y); g.lineTo(m, y + gap); g.closePath(); g.fill(); g.save(); g.clip(); add(g); for (let i = 0; i < 16; i++) { const px = Math.min(x0, x1) + ((i * 137.5) % Math.abs(x1 - x0)), py = y + Math.sin(i * 5.3) * gap * .8, s = 2 + i % 3; spr(g, glow(SIX[i % 6]), px, py, s * 3.4, s * 3.4, .9); } over(g); g.restore(); }
      add(g); g.globalAlpha = f; for (const s of [-1, 1]) { g.strokeStyle = s < 0 ? PALE : z.light; g.lineWidth = shut ? 7 * f : 3; g.beginPath(); g.moveTo(x0 - d * 20, y); g.lineTo(m, y + s * gap); g.lineTo(X + d * 20, y); g.stroke(); }
      if (shut) { const w = 90 * out3((n - z.shut) / 8); g.globalAlpha = f * .8; for (let i = 0; i < 7; i++) { const q = x0 + (x1 - x0) * (i + .5) / 7, h = w * (i % 2 ? .6 : 1); beam(g, q, y - h, y + h, 7, z.color, '#ffffff', f * .8); } spr(g, glow(z.color), m, y, Math.abs(x1 - x0) * .62, 70 * f, .8 * f); line(g, [x0 - d * 60 * (1 - f), y], [x1 + d * 60 * (1 - f), y], 9 * f, '#ffffff'); }
      over(g); g.globalAlpha = f; for (const q of [x0, X]) { g.fillStyle = '#ffffff'; gem(g, q, y, 6, 12); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke(); } over(g);
    },
    /** Six pillars, one for each Current, and the stroke that answers them. */
    seventh(g, z, P, t, a) {
      const n = z.age + a, x = z.x, col = i => SIX[i], spot = i => { const q = .26 + i * TAU / 6, u = soft((n - 62) / 21); return [x + Math.cos(q) * 262 * (1 - u * .96), 6 + Math.sin(q) * 26 * (1 - u), Math.sin(q), u]; };
      if (n < 86) {
        add(g); g.globalAlpha = soft(n / 14) * .9; seal(g, x, 6, 262 * (1 - soft((n - 62) / 21) * .9), t * .006, 2.6, PALE, z.lit, .1); const L = [0, 1, 2, 3, 4, 5].filter(i => i < z.lit); // a figure closes as they are lit
        if (L.length > 1) { g.strokeStyle = PALE; g.lineWidth = 1.8; g.globalAlpha = .8; g.beginPath(); L.forEach((i, k) => { const [px, py] = spot(i); k ? g.lineTo(px, py - 322) : g.moveTo(px, py - 322); }); if (L.length === 6) g.closePath(); g.stroke(); g.globalAlpha = .4; g.beginPath(); for (const i of L) { const [px, py] = spot(i); g.moveTo(px, py - 322); g.lineTo(x, -150); } g.stroke(); } over(g);
        for (const i of [0, 1, 2, 3, 4, 5].sort((p, q) => spot(p)[1] - spot(q)[1])) { const age = n - (i + 1) * 9; if (age < -7) continue; const [px, py, dz, u] = spot(i), c = col(i), h = 316 * (age < 0 ? .06 : back(age / 9)), w = (15 + dz * 3) * (1 - u * .4), hit = clamp(1 - age / 12), A = age < 0 ? .5 : 1;
          add(g); spr(g, glow(c), px, py - h * .5, 58 + hit * 60, h * .62 + 20, (.42 + hit * .5) * A); spr(g, glow(c), px, py, 90, 14, .7 * A); over(g); if (age < 0) continue;
          g.fillStyle = '#0a0614'; g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(px - w, py); g.lineTo(px - w * .72, py - h + 26); g.lineTo(px, py - h - 6); g.lineTo(px + w * .72, py - h + 26); g.lineTo(px + w, py); g.closePath(); g.fill(); g.stroke();
          add(g); line(g, [px, py - 14], [px, py - h + 30], 5, c); line(g, [px, py - 14], [px, py - h + 30], 1.8, '#ffffff'); g.fillStyle = '#ffffff'; gem(g, px, py - h * .62, 6 + hit * 6, 12 + hit * 10); g.fill(); over(g); }
      } else { const u = (n - 84) / 38, f = clamp(1 - u), w = 150 * (1 - out3(u * 1.7)) + 5; add(g); beam(g, x, -760, 6, w, z.color, '#ffffff', Math.min(1, f * 1.5)); beam(g, x, -760, 6, w * .3 + 2, GOLD, '#ffffff', Math.min(1, f * 1.8)); spr(g, glow('#ffffff'), x, -100, 260 * f, 200 * f, f); spr(g, glow(z.color), x, 0, 700 * out3(u * 2), 40, f);
        for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + .26, d = 90 + 520 * out3(u * 1.2); spr(g, glow(col(i)), x + Math.cos(q) * d, -150 + Math.sin(q) * d * .55, 46 * f, 46 * f, f); g.globalAlpha = f * .8; line(g, [x + Math.cos(q) * d * .5, -150 + Math.sin(q) * d * .275], [x + Math.cos(q) * d, -150 + Math.sin(q) * d * .55], 3, col(i)); }
        const s = 210 * (.8 + .3 * out3(u)); spr(g, sigilSprite(SEAL, PALE, PALE), x, -170, s, s, soft(u * 6) * f); over(g); }
    }
  }
});
// ---- the place his ultimate happens: six worlds on their old orbits, brought into line ----
const night = () => memo('t-night', () => { const q = canvas(1024, 576), g = q.getContext('2d'), b = g.createRadialGradient(512, 250, 20, 512, 250, 640); b.addColorStop(0, '#2a1458'); b.addColorStop(.38, '#140a30'); b.addColorStop(1, '#040209'); g.fillStyle = b; g.fillRect(0, 0, 1024, 576); add(g); for (let i = 0; i < 22; i++) { const x = (i * 211.7) % 1024, y = 120 + (i * 97.3) % 330, r = 90 + (i * 37) % 130; g.globalAlpha = .1; g.drawImage(smoke(i % 4 ? '#6a3fd0' : GOLD), x - r * 1.6, y - r * .6, r * 3.2, r * 1.2); } for (let i = 0; i < 340; i++) { const s = i % 31 ? .5 + (i % 5) * .32 : 2.2; g.globalAlpha = .25 + (i % 7) * .1; g.fillStyle = i % 9 ? '#ffffff' : PALE; g.fillRect((i * 377.7) % 1024, (i * 211.3) % 576, s, s); } g.globalAlpha = 1; return q; });
const world = i => memo('t-world' + i, () => { const q = canvas(128, 128), g = q.getContext('2d'), c = SIX[i], b = g.createRadialGradient(46, 42, 4, 64, 64, 58); b.addColorStop(0, mix(c, '#ffffff', .7)); b.addColorStop(.4, c); b.addColorStop(1, mix(c, '#07030f', .82)); g.fillStyle = b; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.fill(); g.save(); g.clip(); g.globalAlpha = .28; for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#05020c'; g.beginPath(); g.ellipse(64 + Math.sin(k * 2 + i) * 14, 16 + k * 16, 62, 2 + (k * i) % 5, .16 * (i % 3 - 1), 0, TAU); g.fill(); } g.restore(); return q; });
KIND.target = {
  cover: 1, bake() { night(); for (let i = 0; i < 6; i++) { world(i); glow(SIX[i]); } sigilSprite(SEAL, PALE, PALE); },
  init(q) { q.n = q.from ? clamp(Math.ceil((q.from - 28) / 6), 0, 6) : 0; q.at = []; q.line = 0; q.go = 0; q.done = 0; q.vx = 0; },
  cue(q, n) { if (n === 'glyph' && q.n < 6) { q.at[q.n] = q.age; q.n++; } if (n === 'gather') q.go = 1; }, release(q) { q.go = 1; q.n = 6; }, seventh(q) { q.done = q.age; },
  step(q) { if (q.go) q.line = Math.min(60, q.line + 1); },
  back(g, q, v, W, t) {
    const k = q.k, X = W / 2 - v.x * .07, Y = 236, turn = soft(q.line / 34), flat = .3 + .7 * turn, tilt = -.24 * (1 - turn); g.globalAlpha = k; g.drawImage(night(), -40 - v.x * .03, -20, W + 80, 780); add(g); spr(g, glow('#7a4be8'), X, Y, 420, 330, .5 * k);
    g.save(); g.translate(X, Y); g.rotate(tilt); const body = i => { const r = 74 + i * 43, a = 1.1 + i * 2.13 + q.age * (.021 - i * .0026), e = a + (UP + TAU * Math.round((a - UP) / TAU) - a) * turn; return [Math.cos(e) * r, Math.sin(e) * r * flat, r, Math.sin(e)]; };
    for (let i = 0; i < 6; i++) { const r = body(i)[2], lit = i < q.n; g.strokeStyle = lit ? mix(SIX[i], '#ffffff', .35) : GOLD; g.globalAlpha = (lit ? .75 : .3) * k; g.lineWidth = lit ? 2.2 : 1.2; g.beginPath(); g.ellipse(0, 0, r, r * flat, 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 48; i++) { const a = i * TAU / 48 + q.age * .002, r = 338, o = i % 8 ? 8 : 20; g.globalAlpha = .4 * k; g.strokeStyle = GOLD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r * flat); g.lineTo(Math.cos(a) * (r + o), Math.sin(a) * (r + o) * flat); g.stroke(); } over(g);
    if (turn > .5) { add(g); const f = (turn - .5) * 2 * k; beam(g, 0, -420, 0, 26 * f + (q.done ? 60 * clamp(1 - (q.age - q.done) / 30) : 0), '#9a68ff', '#ffffff', f * .85); over(g); }
    for (let i = 0; i < 6; i++) { const [x, y, , z] = body(i), lit = i < q.n, pop = lit && q.at[i] ? clamp(1 - (q.age - q.at[i]) / 16) : 0, r = (15 + i * 2.2) * (1 + z * .12 * (1 - turn)) * (1 + pop * .5); add(g); if (lit) spr(g, glow(SIX[i]), x, y, r * (3 + pop * 4), undefined, .8 * k); over(g); spr(g, world(i), x, y, r, r, (lit ? 1 : .38) * k); }
    g.restore(); add(g); spr(g, glow('#ffffff'), X, Y, 54 + 10 * Math.sin(t * .1), undefined, k); g.fillStyle = '#ffffff'; g.globalAlpha = k; gem(g, X, Y, 9, 22); g.fill(); over(g);
    g.globalAlpha = k; const fl = g.createLinearGradient(0, 596, 0, 720); fl.addColorStop(0, '#1b0f3a'); fl.addColorStop(1, '#05030c'); g.fillStyle = fl; g.fillRect(0, 598, W, 124); add(g); g.strokeStyle = GOLD; g.lineWidth = 1.5; g.globalAlpha = .7 * k; g.beginPath(); g.moveTo(0, 599); g.lineTo(W, 599); g.stroke(); g.globalAlpha = .22 * k; g.beginPath(); for (let i = -14; i < 15; i++) { g.moveTo(X + i * 40, 600); g.lineTo(X + i * 150 - v.x * .5, 720); } g.stroke(); over(g);
  },
  world(g, q, t) { // each Current answers, comes to his raised hand and waits there
    const f = q.f, J = f.J; if (!J || q.end || q.done || !q.n) return; const [hx, hy] = J.hF, u = q.go ? soft(q.line / 9) : 0; if (u >= 1) return; add(g); for (let i = 0; i < q.n; i++) { const w = out3((q.age - (q.at[i] ?? 0)) / 15), a = t * .05 + i * TAU / 6, r = (62 + (1 - w) * 520) * (1 - u), x = hx + Math.cos(a) * r, y = Math.min(-6, hy + Math.sin(a) * r * .5); spr(g, glow(SIX[i]), x, y, 24 + (1 - w) * 20, undefined, 1); spr(g, glow('#ffffff'), x, y, 9, undefined, 1); g.globalAlpha = .5 * w; line(g, [hx, hy], [x, y], 1.6, SIX[i]); } over(g);
  },
  near(g, q, t) { const f = q.f, J = f.J; if (!J || q.end || q.done || q.age < 30) return; const u = Math.min(1, (q.n + (q.go ? 3 : 0)) / 7), [x, y] = J.hF, r = 6 + 20 * u; add(g); spr(g, glow('#9a68ff'), x, y, r * 4, undefined, .9); g.globalAlpha = .9; seal(g, x, y, r * 1.9, -t * .05, 2.4, PALE, q.n); g.fillStyle = '#ffffff'; gem(g, x, y, r * .5, r); g.fill(); over(g); }
};
KIND.unbound = KIND.target;
// ---- the wardrobe ----
const C = CHARS.target, L2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
C.hem = (f, mk) => { f.chains = [mk(8, 19), mk(8, 21), mk(7, 19), mk(7, 13)]; };
C.sway = (f, J, t, d, up, chain) => { const w = Math.sin; for (let i = 0; i < 3; i++) chain(f.chains[i], J.neck[0] - d * (9 + i * 7), J.neck[1] + 9 + i * 5, -d * (.1 + i * .27) + w(t * .05 + i * .9) * .2, .64 - i * .06, .885); chain(f.chains[3], J.neck[0] - d * 15, J.neck[1] + 6, -d * .56 + w(t * .1) * .24, .24 + w(t * .12) * .42, .88); };
const cloth = (c, J, d) => { const [A, B, Z] = c, P = new Path2D(), a = A.at(-1), b = B.at(-1), z = Z.at(-1); P.moveTo(J.neck[0] + d * 11, J.neck[1] + 7); for (const p of A) P.lineTo(p.x, p.y); P.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 16); P.lineTo(b.x, b.y + 12); P.lineTo((b.x + z.x) / 2, (b.y + z.y) / 2 - 16); P.lineTo(z.x, z.y); for (let i = Z.length - 1; i >= 0; i--) P.lineTo(Z[i].x, Z[i].y); P.closePath(); return P; };
C.garb = (g, f, J, ink, k, body) => {
  const s = J.s, d = J.d < 0 ? -1 : 1, L = f.look, t = f.lookT, flat = L.paint, E = L.E, n = J.neck, ch = J.chest;
  if (k === 0) {
    const c = f.chains, P = cloth(c, J, d); if (!flat) { add(g); g.globalAlpha = .75; const q = f.energy >= 300 ? 6 : Math.floor((f.energy || 0) / 50), h = J.head; seal(g, h[0] - d * 5, h[1], 47 * s, t * .004, 2.4, L.c, q); over(g); } // the seal behind his head fills with the Currents as his energy does
    ink(P, 3.4, flat ? L.c : f.flash > 2 ? '#ffffff' : '#0c0620', L.c, null); if (flat || f.flash > 2) return;
    g.save(); g.clip(P); const top = [n[0], n[1]], end = c[1].at(-1), lg = g.createLinearGradient(top[0], top[1], end.x, end.y); lg.addColorStop(0, rgba(E, .04)); lg.addColorStop(1, rgba(E, .5)); g.fillStyle = lg; g.fill(P); add(g); // the lining: a few stars that keep their places as the cloth moves, and the lines between them
    const st = [[0, 3, .5], [1, 3, .1], [0, 5, .6], [1, 5, .4], [2, 4, .2], [1, 7, .3], [2, 6, .3]].map(([i, j, u]) => { const p = c[i][Math.min(j, c[i].length - 1)], q = c[Math.min(2, i + 1)][Math.min(j, c[Math.min(2, i + 1)].length - 1)]; return [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u]; }); g.strokeStyle = L.EL; g.lineWidth = 1; g.globalAlpha = .55; g.beginPath(); st.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); st.forEach((p, i) => spr(g, glow(i % 3 ? L.EL : '#ffffff'), p[0], p[1], 7 + 3 * Math.sin(t * .06 + i * 2), undefined, 1)); over(g); g.restore();
    const e = c[3]; g.strokeStyle = L.c; g.lineWidth = 2.6; g.beginPath(); g.moveTo(e[0].x, e[0].y); for (let i = 1; i < e.length - 1; i++) g.quadraticCurveTo(e[i].x, e[i].y, (e[i].x + e[i + 1].x) / 2, (e[i].y + e[i + 1].y) / 2); g.stroke(); const z = e.at(-1); g.fillStyle = L.L; gem(g, z.x, z.y, 4, 8); g.fill(); // a gold cord, weighted
  }
  if (k === 1) {
    const y = [n[0] - d * 17 * s, n[1] + 11 * s], z = [n[0] + d * 13 * s, n[1] + 9 * s], P = new Path2D(); P.moveTo(...L2(y, n, .1)); P.quadraticCurveTo(n[0] - d * 24 * s, ch[1] + 5 * s, ch[0] - d * 27 * s, ch[1] + 25 * s); P.quadraticCurveTo(ch[0] - d * 8 * s, ch[1] + 17 * s, z[0], z[1] + 3); P.quadraticCurveTo(n[0], n[1] + 12 * s, y[0], y[1] - 3); P.closePath(); ink(P, 3.2, flat ? L.c : '#120a28', L.c, null); if (flat) return;
    const m = L2(J.hip, ch, .66), pu = .5 + .5 * Math.sin(t * .055), a = J.hip, ux = (ch[0] - a[0]) / (60 * s), uy = (ch[1] - a[1]) / (60 * s), at = (v, w) => [m[0] + ux * v - uy * w * d, m[1] + uy * v + ux * w * d]; g.globalAlpha = .9; line(g, at(13 * s, 0), at(23 * s, 0), 2, L.c); line(g, at(-13 * s, 0), at(-32 * s, 0), 2, L.c); g.globalAlpha = 1; // one straight line, and the light it runs through
    add(g); const r = (30 + pu * 9) * s * (f.energy >= 300 ? 1.35 : 1); spr(g, glow(E), m[0], m[1], r, undefined, 1); over(g); const D = (w, h) => { g.beginPath(); [[h, 0], [0, w], [-h, 0], [0, -w]].forEach((p, i) => { const q = at(p[0] * s, p[1] * s); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); }; D(8.5, 12.5); g.fillStyle = '#1a0a38'; g.fill(); g.strokeStyle = L.c; g.lineWidth = 2; g.stroke(); D(5, 8); g.fillStyle = mix(E, '#ffffff', .55 + pu * .4); g.fill();
    const h = J.head, c = Math.cos(J.ang), q = Math.sin(J.ang), H = (x, v) => [h[0] + d * x * c * s * J.hk + v * q * s * J.hk, h[1] + d * x * q * s * J.hk - v * c * s * J.hk]; line(g, H(17, 11), H(14.5, 21), 2, L.L); // the seventh line, over the eye
  }
  if (k === 2 && !flat) {
    for (const u of [.52, .62]) { const p = L2(J.eF, J.hF, u), v = [J.hF[0] - J.eF[0], J.hF[1] - J.eF[1]], l = Math.hypot(...v) || 1, w = 10.5 * s * f.c.thick; line(g, [p[0] - v[1] / l * w, p[1] + v[0] / l * w], [p[0] + v[1] / l * w, p[1] - v[0] / l * w], 2, L.c); }
    const S = f.scene; if (S && S.S === WIN.target && S.t > 38) { const x = J.hF[0] + d * 9, y = J.hF[1] - 42, u = soft((S.t - 38) / 24); add(g); spr(g, glow(E), x, y, 60 * u, undefined, .7); for (let i = 0; i < 6; i++) { const r = (11 + i * 6.5) * u, a = t * (.06 - i * .006) + i * 1.9; g.globalAlpha = .55; g.strokeStyle = L.c; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r * .34, -.2 * d, 0, TAU); g.stroke(); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .34 - Math.cos(a) * r * .2 * d; spr(g, glow(SIX[i]), px, py, 9, undefined, 1); spr(g, glow('#ffffff'), px, py, 3.6, undefined, 1); } g.fillStyle = '#ffffff'; g.globalAlpha = u; gem(g, x, y, 3.4, 7); g.fill(); over(g); } // the six, small enough to hold
  }
};
C.eye = (g, f, E, shape) => { if (shape) return false; const c = g.fillStyle; g.beginPath(); [[1, -2], [12, -6.5], [23, -1], [13, 4.4]].forEach((v, i) => { const e = E(...v); i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]); }); g.closePath(); g.fill(); g.fillStyle = f.look.E; g.beginPath(); [[13.4, -5], [16, -1], [13.4, 3.4], [10.8, -1]].forEach((v, i) => { const e = E(...v); i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]); }); g.closePath(); g.fill(); g.fillStyle = c; return true; };
// ---- what happens around him ----
const note = (snd, i, l) => snd('chord', ['target', [62, 65, 67, 69, 72, 74, 76][i], l]);
C.cues = {
  seam(r, f) { const x = f.x, c = f.tint[0]; r.fx.mark(58, (g, u, t) => { const o = u < .24 ? out3(u / .24) : 1, wide = 34 * soft((u - .24) / .14) * (1 - soft((u - .62) / .38)), top = -118 - 150 * o, bot = Math.min(2, -118 + 122 * o), a = 1 - soft((u - .8) / .2); if (wide > 1) { over(g); g.globalAlpha = a; g.fillStyle = '#0a0418'; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + wide * 1.7, -130, x, bot); g.quadraticCurveTo(x - wide * 1.7, -130, x, top); g.fill(); add(g); g.globalAlpha = a; g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 6; i++) spr(g, glow(SIX[i]), x + Math.sin(i * 2.4 + t * .1) * wide * .5, -210 + i * 34, 13, undefined, a); } else beam(g, x, top, bot, 12, c, '#ffffff', a); }, 1); },
  part(r, f, snd) { r.fx.ring(f.x, 0, 170, GOLD, 26, .2, 6); snd('energy', ['convergence', 'cast']); },
  tread(r, f, snd) { const i = f.trod = ((f.trod ?? -1) + 1) % 3; r.fx.ring(f.x, 0, 78, SIX[i * 2 + 1], 28, .2, 5); r.fx.ring(f.x, 0, 46, PALE, 22, .2, 4); snd('step'); note(snd, i * 2, .5); },
  seven(r, f, snd) { const [x, y] = f.J.hF, d = f.dir; r.fx.mark(40, (g, u) => { const o = out3(u * 3), a = 1 - soft((u - .55) / .45); add(g); for (let i = 0; i < 6; i++) { const q = UP + d * (i - 2.5) * .42, R1 = 74 * o; spr(g, glow(SIX[i]), x + Math.cos(q) * R1, y + Math.sin(q) * R1, 20, undefined, a); spr(g, glow('#ffffff'), x + Math.cos(q) * R1, y + Math.sin(q) * R1, 7, undefined, a); } const v = soft((u - .2) / .16); beam(g, x, y - 128 * v, y + 40 * v, 9 * a, '#9a68ff', '#ffffff', a); g.globalAlpha = a * .7; seal(g, x, y, 74 * o, UP, 1.6, GOLD); }); snd('chord', ['target', [62, 67, 72, 76], .9]); r.bump(3); },
  orrery(r, f, snd) { r.fx.star(f.J.hF[0], f.J.hF[1] - 40, 150, f.tint[0], '#ffffff', 12); snd('energy', ['convergence', 'cast']); },
  hush(r, f) { r.fx.ring(f.x, 0, 320, PALE, 40, .2, 6); },
  glyph(r, f, snd) { const i = clamp((r.domain?.n || 1) - 1, 0, 5); r.fx.ring(f.J.hF[0], f.J.hF[1], 60 + i * 9, SIX[i], 18, 1, 5); note(snd, i, 1.2); r.bump(1 + i * .5); },
  gather(r, f, snd) { const [x, y] = f.J.hF; r.fx.star(x, y, 420, f.tint[0], '#ffffff', 13); r.fx.ring(x, y, 260, PALE, 22, 1, 9); r.bump(10); note(snd, 6, 2.2); snd('energy', ['convergence', 'land']); }
};
C.stage = (r, what, z, i, snd) => {
  const fx = r.fx; if (what === 'echo') { const [x, y] = z.at; fx.star(x, y, 170, z.color, '#ffffff', 9); for (let k = 0; k < 6; k++) { const q = k * TAU / 6 + .5; fx.add('streak', x, y, Math.cos(q) * 17, Math.sin(q) * 17, 13, 3, k % 2 ? GOLD : z.light, 0, .9); } note(snd, [0, 2, 4][z.left] ?? 6, .8); snd('energy', ['convergence', 'pop']); r.bump(4); }
  if (what === 'pylon') { const q = .26 + i * TAU / 6, x = z.x + Math.cos(q) * 262; fx.ring(x, 0, 150, SIX[i], 22, .2, 7); fx.burst('streak', 7, x, -30, UP, 20, 20, 3.4, SIX[i], 0, .3); note(snd, i, 1.1); snd('energy', ['convergence', 'land']); r.bump(6 + i); }
  if (what === 'seventh') { r.domain?.on('seventh'); fx.star(z.x, -140, 620, '#9a68ff', '#ffffff', 18); fx.ring(z.x, 0, 720, PALE, 40, .2, 14); fx.ring(z.x, -140, 420, '#ffffff', 30, 1, 14); for (let k = 0; k < 6; k++) fx.burst('glow', 5, z.x, -140, k * TAU / 6, 17, 44, 13, SIX[k], 0, .3); fx.crack(z.x, GOLD, 1.7); r.burst(z.owner, z.x, -140, '#9a68ff', 7); snd('chord', ['target', [50, 62, 69, 76], 2.6]); snd('energy', ['convergence', 'land', 1]); snd('quake'); }
};
/** His instrument: glass, struck softly, with a second voice a fifth above it that arrives late. */
const voice = (tone, noise, hz, chime) => { const v = (n, t, d) => { tone('sine', hz(n), hz(n), d * 1.9, .12, t, undefined, 1, .006); tone('triangle', hz(n + 7), hz(n + 7), d * 1.3, .03, t + .04, undefined, 1, .03); tone('sine', hz(n + 24), hz(n + 24), d * .35, .028, t, undefined, 1); };
  tune('convergence', { volt: { cast: k => { v(62, 0, .5 + k * .6); v(69, .05, .5 + k * .6); tone('sine', 1240, 2480, .22, .035, 0, undefined, 1, .05); noise('bandpass', 3200, 7200, .24, .07, 0, 3, undefined, 1); }, land: k => { tone('sine', 196, 49, .4 + k * .5, .4, 0, undefined, 1); tone('triangle', 1864, 1860, .5, .06, 0, undefined, 1); noise('lowpass', 3600, 120, .26 + k * .3, .34, 0, .7, undefined, 1); } } });
  return { fam: 'convergence', enter: [62, 69, 74, 76], win: [[0, 62], [.16, 65], [.32, 67], [.48, 69], [.64, 72], [.8, 74], [1.15, 76], [1.15, 69], [1.15, 50]], v, swing: big => { tone('sine', big ? 740 : 1180, big ? 370 : 880, big ? .17 : .08, .09, 0, undefined, 1); noise('highpass', big ? 3000 : 4600, 8200, big ? .13 : .07, .07); } }; };
tune('target', { who: voice }); tune('unbound', { who: voice });

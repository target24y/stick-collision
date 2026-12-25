// Spacing. How much room a body takes is read from its current pose, never from a fixed radius:
// a lunging torso, a wide stance, a curled jump and a fighter on the floor all claim different space.
export const WALL = 830, SPAN = 1040;
const TAU = Math.PI * 2;
/** Update f.ex = room taken in front, behind, above and below the root point. Eased so it never pops. */
export function measure(f) {
  const p = f.pose, s = f.c.scale, th = Math.min(1.25, f.c.thick), sl = Math.sin(p[2]), cl = Math.cos(p[2]), na = p[2] * .55 + p[3], cr = Math.cos(p[12]), sr = Math.sin(p[12]);
  const cx = sl * 60, cy = cl * 60, ex = cx + Math.sin(na) * 40, ey = cy + Math.cos(na) * 40, X = (x, y) => p[0] + x * cr + y * sr, Y = (x, y) => p[1] - x * sr + y * cr;
  const c = X(cx, cy), h = X(ex, ey), still = f.y >= 0 && !f.mv && f.state !== 'down';
  let F = Math.max(p[0] + 15 * th, c + 17 * th, h + 22), B = Math.max(-p[0] + 15 * th, -c + 17 * th, -h + 22); const top = Math.max(p[1] + 12, Y(cx, cy) + 17, Y(ex, ey) + 25), low = Math.min(p[1] - 15, Y(cx, cy) - 17, Y(ex, ey) - 25, f.y >= 0 ? 0 : 300);
  if (still && !f.c.hover) { F = Math.max(F, p[8] - 2); B = Math.max(B, -p[10] - 14); } if (f.c.hover && still) { F = Math.max(F, 40); B = Math.max(B, 34); }
  if (f.state === 'down') { F = Math.min(F, 58); B = Math.min(B, 58); }
  const d = (1 + Math.cos(p[13] * TAU)) / 2, a = F * d + B * (1 - d), b = B * d + F * (1 - d), E = f.ex, k = .4; E[0] += (a * s - E[0]) * k; E[1] += (b * s - E[1]) * k; E[2] = top * s; E[3] = low * s;
}
const side = (f, toward) => (f.dir === toward ? f.ex[0] : f.ex[1]);
/** Distance the two roots need right now so that the bodies do not cross. sign = which side b is on. */
export const room = (a, b, sign) => side(a, sign) + side(b, -sign) + 6;
export const clears = (a, b) => Math.min(-a.y + a.ex[2], -b.y + b.ex[2]) - Math.max(-a.y + a.ex[3], -b.y + b.ex[3]) < 26;
const ghost = f => f.hidden > 0 || f.mv?.kind === 'cine' || f.state === 'locked' || (f.mv?.pass && f.mt >= f.mv.pass[0] && f.mt <= f.mv.pass[1]);
/** Keep bodies apart. Closing speed is cancelled at contact; leftover overlap is eased out, never snapped. */
export function separate(m, a, b) {
  let gap = b.x - a.x; const off = ghost(a) || ghost(b);
  if (!off && !clears(a, b)) {
    let sign = Math.sign(gap) || a.dir; const air = a.y < 0 !== b.y < 0, up = a.y < b.y ? a : b;
    // someone landing on a head slides down the side they are travelling towards
    if (air && Math.abs(gap) < 46 && Math.abs(up.vx) > 1.5) { const q = up === b ? 1 : -1; sign = Math.sign(up.vx) * q; }
    const need = room(a, b, sign), p = need - gap * sign;
    if (p > 0) {
      const va = a.x - a.px, vb = b.x - b.px, close = Math.max(0, (va - vb) * sign), fast = a.exit > 0 || b.exit > 0 ? 24 : air ? 13 : 9, push = Math.min(p, close + fast);
      let wa = .5, wb = .5; const heavy = f => (f.c.thick > 1.2 ? 1.7 : 1) * (f.state === 'down' ? 2.4 : f.mv && f.grounded ? 1.4 : 1); const ha = heavy(a), hb = heavy(b); wa = hb / (ha + hb); wb = 1 - wa;
      const pinned = (f, s) => f.x * s >= WALL - 1; if (pinned(a, -sign)) { wa = 0; wb = 1; } else if (pinned(b, sign)) { wb = 0; wa = 1; }
      a.x -= push * wa * sign; b.x += push * wb * sign; if (a.vx * sign > 0) a.vx *= .5; if (b.vx * sign < 0) b.vx *= .5;
    }
  }
  if (a.exit > 0) a.exit--; if (b.exit > 0) b.exit--;
  gap = b.x - a.x; const wide = SPAN - Math.abs(gap); if (wide < 0) { const s = Math.sign(gap); a.x -= wide / 2 * s; b.x += wide / 2 * s; }
  for (const f of [a, b]) f.x = Math.max(-WALL, Math.min(WALL, f.x));
}
/** Ideal root distance for strike i of a move: the fist or foot arrives at the surface of the body. */
export const contact = (att, mv, i, def) => mv.tips[Math.min(i, mv.tips.length - 1)][0] * att.c.scale + (def.state === 'down' ? 40 : 21) * def.c.scale * Math.min(1.25, def.c.thick);

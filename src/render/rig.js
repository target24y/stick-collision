// Skeleton solver and character artist. Every limb is a tapered capsule merged into one Path2D, so a neon
// outline costs a stroke plus a fill: no blur filters and no per-frame images.
import { mix, rgba } from '../game/characters.js';
import { LEN } from '../game/poses.js';
import { WIN } from '../game/scenes.js';
import { glow } from './sprites.js';
const TAU = Math.PI * 2, tmp = new Float32Array(LEN), out2 = [0, 0, 0, 0];
const ik = (ox, oy, tx, ty, l1, l2, bend) => {
  let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || .01; const max = (l1 + l2) * .995;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; } const min = Math.abs(l1 - l2) + 6; if (d < min) { dx *= min / d; dy *= min / d; d = min; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
  out2[0] = ox + dx / d * a - dy / d * h; out2[1] = oy + dy / d * a + dx / d * h; out2[2] = ox + dx; out2[3] = oy + dy;
};
/** Filled in by garb.js: how made fighters are dressed. Kept as a hook so this file needs to know nothing about clothes. */
export const tailor = { dress: null, step: null, wear: null, eye: null };
export const newJ = () => ({ hk: 1, hn: 1, hip: [0, 0], chest: [0, 0], head: [0, 0], sF: [0, 0], sB: [0, 0], eF: [0, 0], eB: [0, 0], hF: [0, 0], hB: [0, 0], kF: [0, 0], kB: [0, 0], fF: [0, 0], fB: [0, 0], tF: [0, 0], tB: [0, 0], neck: [0, 0], ang: 0, d: 1, s: 1, x: 0, y: 0 });
/** Turn an interpolated pose into world-space joints. */
export function solve(f, a, J) {
  for (let i = 0; i < LEN; i++) tmp[i] = f.prev[i] + (f.pose[i] - f.prev[i]) * a;
  const [hx, hy, lean, head, hfx, hfy, hbx, hby, , , , , rot, yaw] = tmp, s = f.c.scale, cy0 = Math.cos(yaw * TAU), side = Math.abs(Math.sin(yaw * TAU)), d = (f.face ?? f.dir) * cy0, dd = d < 0 ? -1 : 1;
  const X = f.px + (f.x - f.px) * a, Y = f.py + (f.y - f.py) * a, cr = Math.cos(rot), sr = Math.sin(rot);
  const put = (p, x, y) => { const rx = x - hx, ry = y - hy; p[0] = X + (hx + rx * cr + ry * sr) * s * d; p[1] = Y - (hy - rx * sr + ry * cr) * s; };
  const sl = Math.sin(lean), cl = Math.cos(lean), cx = hx + sl * 60, cy = hy + cl * 60, na = lean * .55 + head;
  J.hk = f.c.headK || 1; J.hn = f.c.handK || 1; J.x = X; J.y = Y; J.d = d; J.s = s; J.ang = (na + rot) * d; J.turn = side;
  put(J.hip, hx, hy); put(J.chest, cx, cy); put(J.neck, cx + Math.sin(na) * 12, cy + Math.cos(na) * 12); put(J.head, cx + Math.sin(na) * 40, cy + Math.cos(na) * 40);
  const sx = cx - sl * 7, sy = cy - cl * 7, w = (f.c.thick > 1.2 ? 15 : 8), wide = side * (f.c.thick > 1.2 ? 22 : 17) * s;
  put(J.sF, sx + w * cl, sy); put(J.sB, sx - w * cl, sy); // seen from the front in the middle of a turn, the shoulders open up
  ik(sx + w * cl, sy, sx + w * cl + hfx, sy + hfy, 41, 41, -1); put(J.eF, out2[0], out2[1]); put(J.hF, out2[2], out2[3]);
  ik(sx - w * cl, sy, sx - w * cl + hbx, sy + hby, 41, 41, -1); put(J.eB, out2[0], out2[1]); put(J.hB, out2[2], out2[3]);
  if (wide > 1) { J.sF[0] += wide; J.sB[0] -= wide; J.eF[0] += wide * 1.7; J.eB[0] -= wide * 1.7; J.hF[0] += wide * 1.9; J.hB[0] -= wide * 1.9; }
  // legs are solved in the world, from the hips down to wherever the feet were planted
  const leg = (F, k, ft, toe, o) => {
    put(k, hx + o, hy); const fx = F.px + (F.x - F.px) * a, fy = F.py + (F.y - F.py) * a; ik(k[0], k[1], fx, fy - 9 * s, 55 * s, 55 * s, -dd); k[0] = out2[0]; k[1] = out2[1]; ft[0] = out2[2]; ft[1] = out2[3];
    const dx = ft[0] - k[0], dy = ft[1] - k[1], l = Math.hypot(dx, dy) || 1, g = Math.max(0, Math.min(1, -fy / 30)); // flat on the floor, follows the shin in the air
    let tx = (1 - g) * dd + g * dd * dy / l, ty = -g * dd * dx / l; const n = Math.hypot(tx, ty) || 1, L = 17 * s * (1 - .5 * side); toe[0] = ft[0] + tx / n * L; toe[1] = ft[1] + ty / n * L;
  };
  leg(f.ft[0], J.kF, J.fF, J.tF, 5); leg(f.ft[1], J.kB, J.fB, J.tB, -5);
  return J;
}
const cap = (P, a, r1, b, r2) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .5) { P.moveTo(a[0] + r1, a[1]); P.arc(a[0], a[1], r1, 0, TAU); return; }
  const an = Math.atan2(dy, dx), o = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / l)));
  P.moveTo(a[0] + Math.cos(an + o) * r1, a[1] + Math.sin(an + o) * r1); P.arc(a[0], a[1], r1, an + o, an - o + TAU); P.arc(b[0], b[1], r2, an - o, an + o); P.closePath();
};
const disc = (P, p, r) => { P.moveTo(p[0] + r, p[1]); P.arc(p[0], p[1], r, 0, TAU); };
export function paths(J, th) {
  const s = J.s, t = s * th, back = new Path2D(), body = new Path2D(), arm = new Path2D(), HR = 27 * s * J.hk * (th > 1.2 ? .92 : 1);
  cap(back, J.sB, 12 * t, J.eB, 10.5 * t); cap(back, J.eB, 10.5 * t, J.hB, 12 * t); disc(back, J.hB, 13.5 * t * J.hn);
  cap(back, J.hip, 14.5 * t, J.kB, 12.5 * t); cap(back, J.kB, 12.5 * t, J.fB, 10 * t); cap(back, J.fB, 10 * t, J.tB, 8 * t);
  cap(body, J.hip, 15 * t, J.chest, (th > 1.2 ? 23 : 18) * t); if (th > 1.2) cap(body, J.sB, 17 * t, J.sF, 17 * t);
  cap(body, J.chest, 10 * t, J.head, 10 * t); disc(body, J.head, HR);
  cap(body, J.hip, 15 * t, J.kF, 13 * t); cap(body, J.kF, 13 * t, J.fF, 10.5 * t); cap(body, J.fF, 10.5 * t, J.tF, 8.5 * t);
  cap(arm, J.sF, 12.5 * t, J.eF, 11 * t); cap(arm, J.eF, 11 * t, J.hF, 12.5 * t); disc(arm, J.hF, 14.5 * t * J.hn);
  return { back, body, arm, HR };
}
const BODY = { ink: [.05, 0], deep: [.3, .06], ash: [.46, .2], pale: [.86, .5] }; // how much of its own colour the skin holds, top and bottom
// ---- per-fighter render state ----
export function dress(f) {
  const c = f.color, L = f.light;
  f.look = { c, L, top: mix(mix(f.c.deep, '#05060d', .35), c, .06), bot: '#030409', dim: mix(c, f.c.deep, .38), soft: rgba(c, .5), S: c, SL: L, E: f.tint[0], EL: f.tint[1] };
  if (f.c.spec) { const k = f.c.spec.look, S = f.c.accents[f.skin] || f.c.accents[0], B = BODY[k.body]; Object.assign(f.look, { S, SL: mix(S, '#ffffff', .6), top: mix('#05060d', c, B[0]), bot: mix('#030409', c, B[1]), pale: k.body === 'pale' }); }
  f.blade = 0; f.warp = 0; f.face = f.dir; f.J = newJ(); f.trail = []; f.ghosts = []; f.chains = []; f.lookT = Math.random() * 99; f.hair = [0, 0, 0, 0];
  const mk = (n, l) => { const a = []; for (let i = 0; i < n; i++) a.push({ x: f.x - f.dir * i * l, y: f.y - 150, ox: f.x - f.dir * i * l, oy: f.y - 150 }); a.len = l; return a; };
  if (f.c.spec) tailor.dress(f, mk); f.c.hem?.(f, mk);
  if (f.id === 'phantom') f.chains = [mk(9, 15), mk(8, 13)];
  if (f.id === 'shadow') f.chains = [mk(8, 21), mk(8, 22), mk(8, 20)];
  if (f.id === 'frost') f.chains = [mk(6, 17), mk(6, 15)]; if (f.id === 'inferno') f.chains = [mk(6, 13), mk(5, 13)]; if (f.id === 'titan') f.chains = [mk(4, 14), mk(4, 13)]; if (f.id === 'voltage') f.chains = [mk(8, 12)];
}
const chain = (a, ax, ay, wx, wy, drag) => {
  a[0].x = ax; a[0].y = ay;
  for (let i = 1; i < a.length; i++) { const p = a[i], vx = (p.x - p.ox) * drag, vy = (p.y - p.oy) * drag; p.ox = p.x; p.oy = p.y; p.x += vx + wx * (.5 + i * .08); p.y += vy + wy; if (p.y > -3) p.y = -3; }
  for (let k = 0; k < 3; k++) for (let i = 1; i < a.length; i++) { const p = a[i - 1], q = a[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, e = (d - a.len) / d; if (i === 1) { q.x -= dx * e; q.y -= dy * e; } else { p.x += dx * e * .5; p.y += dy * e * .5; q.x -= dx * e * .5; q.y -= dy * e * .5; } }
};
const sub = newJ();
const PIN = { hF: 'eF', hB: 'eB', fF: 'kF', fB: 'kB' }, LONG = { phantom: 104, titan: 56, shadow: 80, voltage: 48, frost: 88, inferno: 88 };
/** Once per simulation step: cloth, limb trails and afterimages. */
export function stepLook(f, trails = true, held = false) {
  if (f.pivot > 0) f.face = f.dir; f.face += (f.dir - f.face) * .42; if (Math.abs(f.face - f.dir) < .02) f.face = f.dir;
  const ox = f.J.head[0], oy = f.J.head[1], J = solve(f, 1, f.J), t = ++f.lookT, w = f.warp || 0; if (w) { for (const c of f.chains) for (const p of c) { p.x += w; p.ox += w; } f.trail.length = 0; f.warp = 0; }
  const d = f.dir, up = Math.abs(f.core[12] % TAU) > 1.8 ? -1 : 1;
  // hair is a spring: it trails the head, overshoots when the head stops, then settles
  const h = f.hair, tx = Math.max(-24, Math.min(24, (ox - J.head[0]) * 1.5)), ty = Math.max(-20, Math.min(20, (oy - J.head[1]) * 1.2)), far = Math.abs(ox - J.head[0]) > 90; if (!far) { h[2] = (h[2] + (tx - h[0]) * .2) * .76; h[3] = (h[3] + (ty - h[1]) * .2) * .76; h[0] += h[2]; h[1] += h[3]; }
  if (f.c.spec) tailor.step(f, J, t, d, up, chain); f.c.sway?.(f, J, t, d, up, chain);
  if (f.id === 'voltage') f.chains.forEach(c => chain(c, J.chest[0] - d * 13, J.chest[1] + 4, -d * .1 + Math.sin(t * .07) * .1, .95, .9));
  if (f.id === 'phantom') f.chains.forEach((c, i) => chain(c, J.neck[0] - d * 12, J.neck[1] + 4, -d * (.42 + .2 * Math.sin(t * .05 + i)) + Math.sin(t * .11 + i * 2) * .2, .3 + Math.sin(t * .13 + i * 1.7) * .5 + i * .14, .88));
  if (f.id === 'shadow') f.chains.forEach((c, i) => chain(c, J.chest[0] - d * (4 + i * 6), J.chest[1] - 4 + i * 3, -d * (.1 + i * .36) + Math.sin(t * .06 + i) * .2, .62 - i * .06, .88));
  if (f.id === 'frost') f.chains.forEach((c, i) => chain(c, J.hip[0] - d * (3 - i * 5), J.hip[1] - 4 * up, -d * (.12 + i * .1) + Math.sin(t * .05 + i * 2) * .16, .42 - i * .05, .9));
  if (f.id === 'inferno') f.chains.forEach((c, i) => chain(c, J.hip[0] - d * 8, J.hip[1] - 2, -d * (.2 + i * .14) + Math.sin(t * .16 + i * 2) * .3, .3 + Math.sin(t * .2 + i) * .3, .9));
  if (f.id === 'titan') f.chains.forEach((c, i) => chain(c, J.hip[0] - d * (8 - i * 16), J.hip[1] + 2, -d * .05, 1.1, .82));
  if (held) return; const mv = f.mv, m = f.mt - f.anim0, on = mv && f.atk && f.state === 'free' && f.ahits.some(h => m >= h - 3 && m <= h + Math.min(4, f.animA) + 1);
  f.blade = (f.blade || 0) + ((mv?.blade || f.seq && f.id === 'frost' ? 1 : 0) - (f.blade || 0)) * .3;
  if (trails && on) {
    const l = f.limb, reach = mv.blade ? 2.6 : 1; for (let k = 1; k <= 3; k++) { solve(f, k / 3, sub); const h = sub[l], e = sub[PIN[l]], hx = e[0] + (h[0] - e[0]) * reach, hy = e[1] + (h[1] - e[1]) * reach; f.trail.push(hx, hy, e[0] + (h[0] - e[0]) * .25, e[1] + (h[1] - e[1]) * .25); }
    while (f.trail.length > (LONG[f.id] || f.c.long || 76)) f.trail.splice(0, 4);
  } else if (f.trail.length) f.trail.splice(0, f.id === 'phantom' || f.id === 'frost' ? 8 : 16);
  // afterimages: Phantom leaves them whenever it moves fast, Shadow leaves a false body behind each strike
  const quick = Math.abs(f.x - f.px) + Math.abs(f.y - f.py) * .6, fast = f.id === 'phantom' ? on && quick > 3 || quick > 12 || f.seq : f.id === 'shadow' ? on && m === f.ahits[0] || quick > 14 && f.state === 'dash' : f.state === 'dash' || mv?.vel && quick > 11;
  if (trails && fast && !f.hidden && (t % (f.id === 'phantom' ? 2 : 3) === 0 || f.id === 'shadow' && on)) { const p = paths(J, f.c.thick), P = p.back; P.addPath(p.body); P.addPath(p.arm); f.ghosts.push({ P, a: f.id === 'shadow' ? 1 : .75, k: f.id === 'shadow' ? .03 : .05, v: f.id === 'shadow' ? -d * 2.2 : 0, x: 0 }); if (f.ghosts.length > 7) f.ghosts.shift(); }
  for (const g of f.ghosts) { g.a -= g.k; g.x += g.v; } while (f.ghosts.length && f.ghosts[0].a <= 0) f.ghosts.shift();
}
export const spikes = (J, r, list, wob = 0, t = 0, lag = null) => {
  const P = new Path2D(), [hx, hy] = J.head, d = J.d;
  for (let i = 0; i < list.length; i++) {
    const [a, len, w] = list[i], lx = lag ? lag[0] * len / 38 : 0, ly = lag ? lag[1] * len / 38 : 0, L = len * (1 + wob * Math.sin(t * .22 + i * 1.9) * .24), b = a + wob * Math.sin(t * .15 + i) * .1, A = J.ang + a * d, B = J.ang + (b - wob * .16) * d, W = w * d;
    P.moveTo(hx + Math.sin(A - W) * r * .86, hy - Math.cos(A - W) * r * .86);
    P.quadraticCurveTo(hx + Math.sin(A - W * .6) * (r + L * .4), hy - Math.cos(A - W * .6) * (r + L * .4), hx + Math.sin(B) * (r + L) + lx, hy - Math.cos(B) * (r + L) + ly);
    P.quadraticCurveTo(hx + Math.sin(A + W * .4) * (r + L * .35), hy - Math.cos(A + W * .4) * (r + L * .35), hx + Math.sin(A + W) * r * .86, hy - Math.cos(A + W) * r * .86); P.closePath();
  }
  return P;
};
const HAIR = {
  voltage: [[-1.75, 22, .3], [-1.2, 34, .3], [-.65, 40, .3], [-.1, 34, .28], [.42, 24, .26]],
  frost: [[-2.05, 24, .22], [-1.6, 38, .24], [-1.12, 32, .2], [-.72, 50, .25], [-.2, 34, .22], [.2, 40, .2], [.6, 20, .2]],
  inferno: [[-2, 24, .34], [-1.45, 40, .36], [-.9, 46, .36], [-.35, 54, .34], [.15, 36, .3], [.55, 24, .26]],
  shadow: [[-1.15, 32, .62]]
};
export const ribbon = (c, w, tip = .15) => {
  const P = new Path2D(), n = c.length, l = [], r = [];
  for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = w * (1 - (1 - tip) * (i / (n - 1)) ** 1.6); l.push([c[i].x - dy / d * k, c[i].y + dx / d * k]); r.push([c[i].x + dy / d * k, c[i].y - dx / d * k]); }
  const pts = [...l, ...r.reverse()]; P.moveTo((pts[0][0] + pts.at(-1)[0]) / 2, (pts[0][1] + pts.at(-1)[1]) / 2);
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; P.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } P.closePath(); return P;
};
const line = (g, pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const SEG = [['sB', 'eB'], ['eB', 'hB'], ['hip', 'kB'], ['kB', 'fB'], ['hip', 'chest'], ['chest', 'head'], ['hip', 'kF'], ['kF', 'fF'], ['sF', 'eF'], ['eF', 'hF']];
/** Soft neon light around the whole figure. Uses one small sprite many times, which the GPU batches into
 *  a single cheap draw; wide translucent strokes look similar but cost several milliseconds each. */
export function limbGlow(g, f, r, al, n = 3) {
  const J = f.J, spr = glow(f.look.c), R = r * J.s * (f.c.thick > 1.2 ? 1.25 : 1); g.globalAlpha = al;
  for (const [a, b] of SEG) { const p = J[a], q = J[b]; for (let i = 0; i < n; i++) { const u = (i + .5) / n; g.drawImage(spr, p[0] + (q[0] - p[0]) * u - R, p[1] + (q[1] - p[1]) * u - R, R * 2, R * 2); } }
  const h = J.head, H = R * 1.5; g.drawImage(spr, h[0] - H, h[1] - H, H * 2, H * 2);
}
export function drawTrail(g, f) {
  const T = f.trail, n = T.length / 4; if (n < 3) return; const id = f.id, big = f.mv && f.mv.kind !== 'light', L = f.look;
  const seg = (from, w, col, al, ox = 0) => {
    g.fillStyle = col; g.globalAlpha = al; g.beginPath(); let started = false;
    for (let i = from; i < n; i++) { const x = T[i * 4] + ox, y = T[i * 4 + 1]; started ? g.lineTo(x, y) : g.moveTo(x, y); started = true; }
    for (let i = n - 1; i >= from; i--) { const k = i / (n - 1) * w; g.lineTo(T[i * 4] + (T[i * 4 + 2] - T[i * 4]) * k + ox, T[i * 4 + 1] + (T[i * 4 + 3] - T[i * 4 + 1]) * k); }
    g.closePath(); g.fill();
  };
  g.globalCompositeOperation = 'lighter';
  const id2 = f.c.trail || id; if (f.c.trail) { made(g, f, T, n, seg, big); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return; }
  if (id2 === 'voltage') { // the path of the fist, drawn as a discharge
    for (const [w, c, a] of [[7, L.c, .55], [2.6, L.L, 1]]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < n; i++) { const z = i % 2 ? 9 : -9, x = T[i * 4] + z * .5, y = T[i * 4 + 1] + z; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineTo(T[(n - 1) * 4], T[(n - 1) * 4 + 1]); g.stroke(); }
  } else if (id === 'frost') { // broken into facets
    for (let i = 2; i < n; i += 3) { const a = i - 2, k = i / n; g.fillStyle = i % 2 ? L.L : L.c; g.globalAlpha = .2 + k * .5; g.beginPath(); g.moveTo(T[a * 4], T[a * 4 + 1]); g.lineTo(T[i * 4], T[i * 4 + 1]); g.lineTo(T[i * 4] + (T[i * 4 + 2] - T[i * 4]) * .55 * k, T[i * 4 + 1] + (T[i * 4 + 3] - T[i * 4 + 1]) * .55 * k); g.closePath(); g.fill(); }
  } else if (id === 'inferno') { // a tongue of flame that licks upward as it ages
    for (const [w, c, a, h] of [[1, '#ff3a16', .45, 26], [.6, '#ff9a2a', .5, 14], [.28, '#ffe9a8', .7, 4]]) { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < n; i++) { const u = 1 - i / (n - 1), x = T[i * 4], y = T[i * 4 + 1] - u * h * (1 + .7 * Math.sin(i * 1.9 + f.lookT * .8)); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1) * w; g.lineTo(T[i * 4] + (T[i * 4 + 2] - T[i * 4]) * k, T[i * 4 + 1] + (T[i * 4 + 3] - T[i * 4 + 1]) * k); } g.closePath(); g.fill(); }
  } else if (id === 'shadow') { seg(0, .9, L.c, .3, -f.dir * 16); seg(0, .8, L.c, .5); seg(Math.floor(n * .5), .25, L.L, .6); } else { seg(0, big ? 1 : .7, L.c, id === 'titan' ? .6 : .45); seg(Math.floor(n * .4), big ? .4 : .28, L.L, .7); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
/** The path of a strike, in the energy of a made fighter. */
function made(g, f, T, n, seg, big) {
  const { E, EL } = f.look, at = i => [T[i * 4], T[i * 4 + 1]], run = (w, c, a, off) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = at(i), [ox, oy] = off ? off(i) : [0, 0]; i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy); } g.stroke(); };
  switch (f.c.trail) {
    case 'twin': run(5, E, .9); run(1.8, '#ffffff', .9); run(4, EL, .7, i => { const k = .34; return [(T[i * 4 + 2] - T[i * 4]) * k, (T[i * 4 + 3] - T[i * 4 + 1]) * k]; }); seg(0, .34, E, .22); break;
    case 'flame': for (const [w, c, a, h] of [[1, E, .45, 26], [.6, EL, .5, 14], [.28, '#ffffff', .6, 4]]) { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < n; i++) { const u = 1 - i / (n - 1), [x, y0] = at(i), y = y0 - u * h * (1 + .7 * Math.sin(i * 1.9 + f.lookT * .8)); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1) * w; g.lineTo(T[i * 4] + (T[i * 4 + 2] - T[i * 4]) * k, T[i * 4 + 1] + (T[i * 4 + 3] - T[i * 4 + 1]) * k); } g.closePath(); g.fill(); } break;
    case 'wire': run(7, E, .55, i => [(i % 2 ? 9 : -9) * .5, i % 2 ? 9 : -9]); run(2.6, EL, 1, i => [(i % 2 ? 9 : -9) * .5, i % 2 ? 9 : -9]); break;
    case 'facets': for (let i = 2; i < n; i += 3) { const a = i - 2, k = i / n; g.fillStyle = i % 2 ? EL : E; g.globalAlpha = .2 + k * .5; g.beginPath(); g.moveTo(...at(a)); g.lineTo(...at(i)); g.lineTo(T[i * 4] + (T[i * 4 + 2] - T[i * 4]) * .55 * k, T[i * 4 + 1] + (T[i * 4 + 3] - T[i * 4 + 1]) * .55 * k); g.closePath(); g.fill(); } break;
    case 'brush': g.globalCompositeOperation = 'source-over'; seg(0, big ? 1.1 : .85, '#08070d', .8); g.globalCompositeOperation = 'lighter'; run(4, E, .9); for (let i = 1; i < n; i += 2) { const k = i / n; g.globalAlpha = k * .8; g.fillStyle = E; g.beginPath(); g.arc(T[i * 4] + Math.sin(i * 5) * 12, T[i * 4 + 1] + Math.cos(i * 7) * 12, 2 + (i % 3), 0, TAU); g.fill(); } break;
    case 'proof': seg(0, .5, E, .34); run(5, E, .7); run(1.8, '#ffffff', 1); g.strokeStyle = f.look.L; g.lineWidth = 1.6; g.globalAlpha = .9; g.beginPath(); for (let i = n % 4; i < n; i += 4) { const [x, y] = at(i), k = .3 * i / n; g.moveTo(x, y); g.lineTo(x + (T[i * 4 + 2] - T[i * 4]) * k, y + (T[i * 4 + 3] - T[i * 4 + 1]) * k); } g.stroke(); break;
    case 'dust': seg(0, .5, E, .22); for (let i = 0; i < n; i++) { const k = i / n, [x, y] = at(i), z = (2 + (i * 7 % 5)) * (.5 + k); for (const o of [-1, 1]) { g.globalAlpha = k; g.fillStyle = i % 3 ? EL : '#ffffff'; g.fillRect(x + Math.sin(i * 3.1 + o) * 14 - z / 2, y + Math.cos(i * 4.7 + o) * 14 - z / 2, z, z); } } break;
    default: seg(0, big ? 1 : .7, E, .5); seg(Math.floor(n * .4), big ? .4 : .28, EL, .7);
  }
}
/** Leave the body where it was: the thing a blow goes through. Call it before the next stepLook. */
export function leave(f, drift = 0) { if (!f.J || f.hidden) return; const p = paths(f.J, f.c.thick), P = p.back; P.addPath(p.body); P.addPath(p.arm); f.ghosts.push({ P, a: 1.5, k: .05, v: drift, x: 0 }); if (f.ghosts.length > 7) f.ghosts.shift(); }
export function drawGhosts(g, f) { if (!f.ghosts.length) return; g.globalCompositeOperation = 'lighter'; g.fillStyle = f.look.E; for (const q of f.ghosts) if (q.a > 0) { g.globalAlpha = q.a * .5; if (q.x) { g.save(); g.translate(q.x, 0); g.fill(q.P); g.restore(); } else g.fill(q.P); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

// How an eye looks when nobody is fighting.
const FACE = { shut: [[4, 3], [12, 5.5], [21, 3.5], [20, 6], [12, 8], [5, 5.5]], sad: [[4, 2], [20, -4], [20, 5], [9, 6]], wide: [[4, -4], [9, -8], [17, -8], [21, -4], [21, 4], [16, 8], [9, 7], [5, 3]], calm: [[4, -2], [12, -4], [20, -3], [20, 5], [8, 6]], hard: [[4, 1], [21, -6], [21, 4], [9, 6]], glad: [[4, 5], [12, -5], [21, 4], [18, 6], [12, .5], [7, 7]], soft: [[4, -1], [20, -1], [19, 5], [8, 5.5]] };
/** Paint a fighter. q: 0 = lean, 1 = normal, 2 = full glow. */
export function drawFighter(g, f, a, q = 2, still = false) {
  if (f.hidden > 0) return;
  const J = solve(f, a, f.J), L = f.look, s = J.s, d = J.d, t = f.lookT + a, th = f.c.thick, p = paths(J, th), id = f.id, ice = f.state === 'frozen';
  const rim = ice ? '#c9f6ff' : f.chill > 0 ? mix(L.c, '#8fe9ff', .6) : L.c, hi = ice ? '#ffffff' : L.L, fl = f.flash > 2;
  g.lineJoin = 'round'; g.lineCap = 'round';
  const body = g.createLinearGradient(0, J.head[1] - 40, 0, J.hip[1] + 100 * s); body.addColorStop(0, fl ? '#ffffff' : ice ? '#5aa9c9' : L.top); body.addColorStop(.75, fl ? hi : ice ? '#123a52' : L.bot);
  const ink = (P, w, fill, r = rim, h = hi) => { g.strokeStyle = r; g.lineWidth = w; g.stroke(P); if (h) { g.strokeStyle = h; g.lineWidth = w * .42; g.stroke(P); } g.fillStyle = fill; g.fill(P); };
  // aura
  if (q > 0) { g.globalCompositeOperation = 'lighter'; const R = (f.buff > 0 ? 250 : 190) * s, pu = 1 + Math.sin(t * .08) * .05; g.globalAlpha = f.buff > 0 ? .55 : .3; g.drawImage(glow(L.c), J.chest[0] - R * pu, J.chest[1] - R * pu + 20, R * 2 * pu, R * 2 * pu); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  // cloth behind the body
  if (id === 'shadow') {
    const [A, B, C] = f.chains, P = new Path2D(); P.moveTo(J.chest[0] + d * 12, J.chest[1] - 8);
    for (const c of A) P.lineTo(c.x, c.y); const e = [A, B, C].map(c => c.at(-1)); P.lineTo((e[0].x + e[1].x) / 2, (e[0].y + e[1].y) / 2 - 12); P.lineTo(e[1].x, e[1].y + 8); P.lineTo((e[1].x + e[2].x) / 2, (e[1].y + e[2].y) / 2 - 14); P.lineTo(e[2].x, e[2].y);
    for (let i = C.length - 1; i >= 0; i--) P.lineTo(C[i].x, C[i].y); P.closePath(); ink(P, 4, fl ? '#fff' : mix(f.c.deep, '#05030c', .45), rim, null);
  }
  if (id === 'frost') f.chains.forEach((c, i) => ink(ribbon(c, (i ? 9 : 12) * s, .5), 3, fl ? '#fff' : mix(f.c.deep, L.c, i ? .3 : .18), rim, null));
  if (id === 'inferno') f.chains.forEach((c, i) => ink(ribbon(c, (i ? 6 : 8) * s), 3, i ? '#7a1408' : L.c, i ? L.c : L.L, null));
  if (id === 'titan') f.chains.forEach(c => ink(ribbon(c, 8 * s, .85), 3, mix(L.dim, '#05060d', .5), rim, null));
  if (id === 'voltage') { const c = f.chains[0], e = c.at(-1), p = c.at(-2), P = new Path2D(); P.moveTo(c[0].x, c[0].y); for (let i = 1; i < c.length - 1; i++) P.quadraticCurveTo(c[i].x, c[i].y, (c[i].x + c[i + 1].x) / 2, (c[i].y + c[i + 1].y) / 2); P.lineTo(e.x, e.y); // a loose power lead, plug and all
    g.strokeStyle = rim; g.lineWidth = 8; g.stroke(P); g.strokeStyle = '#120d02'; g.lineWidth = 4; g.stroke(P); const an = Math.atan2(e.y - p.y, e.x - p.x); g.save(); g.translate(e.x, e.y); g.rotate(an); g.fillStyle = hi; g.fillRect(10, -5, 8, 2.4); g.fillRect(10, 3, 8, 2.4); g.fillStyle = rim; g.fillRect(-4, -8, 15, 16); g.restore(); if (q > 0 && !still && Math.floor(t / 9) % 7 === 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(L.c), e.x - 26, e.y - 26, 52, 52); g.globalCompositeOperation = 'source-over'; } }
  if (id === 'phantom') f.chains.forEach((c, i) => ink(ribbon(c, (i ? 7 : 9) * s), 3, i ? L.dim : L.c, i ? L.dim : L.L, null));
  if (q > 0) { g.globalCompositeOperation = 'lighter'; limbGlow(g, f, 46, .38, 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  const garb = f.c.garb || f.c.spec && tailor.wear; garb?.(g, f, J, ink, 0, body); const rw = f.c.rim || 1; ink(p.back, 5.5 * rw, body, rim, null);
  const hair = HAIR[id] && spikes(J, 27 * s, HAIR[id], id === 'inferno' ? 1 : id === 'voltage' ? .25 : 0, t, f.hair);
  if (hair && id !== 'frost') ink(hair, 5, fl ? '#fff' : id === 'inferno' ? L.c : id === 'shadow' ? L.top : body);
  ink(p.body, 8.5 * rw, body);
  if (hair && id === 'frost') ink(hair, 3, fl ? '#fff' : mix(L.c, f.c.deep, .3), rim, '#ffffff');
  if (id === 'inferno') { const P = spikes(J, 25 * s, [[-1.3, 20, .24], [-.8, 27, .24], [-.3, 30, .22], [.1, 18, .2]], 1.2, t * 1.2, f.hair); g.fillStyle = L.L; g.fill(P); }
  if (id === 'titan') {
    line(g, [lerp2(J.hip, J.chest, .1), [J.hip[0] + d * 15 * s, J.hip[1] - 8 * s]], 6, rim); const m = lerp2(J.hip, J.chest, .72), pul = .5 + .5 * Math.sin(t * .07); g.globalAlpha = .55 + pul * .45;
    line(g, [[m[0] - d * 8, m[1] - 18], [m[0] + d * 4, m[1] - 4], [m[0] - d * 2, m[1] + 8], [m[0] + d * 10, m[1] + 22]], 3, hi); line(g, [[m[0] + d * 4, m[1] - 4], [m[0] + d * 18, m[1] - 9]], 2.4, hi); g.globalAlpha = 1;
  }
  if (id === 'voltage') { const m = lerp2(J.hip, J.chest, .7); g.fillStyle = hi; g.beginPath(); [[4, -20], [-9, 3], [0, 3], [-4, 20], [11, -5], [2, -5]].forEach((v, i) => i ? g.lineTo(m[0] + d * v[0], m[1] + v[1]) : g.moveTo(m[0] + d * v[0], m[1] + v[1])); g.closePath(); g.fill(); }
  if (id === 'phantom') { const n = J.neck; g.strokeStyle = L.dim; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(n[0] - d * 15, n[1] + 6); g.quadraticCurveTo(n[0], n[1] + 17, n[0] + d * 17, n[1] + 2); g.stroke(); g.strokeStyle = L.c; g.lineWidth = 9 * s; g.stroke(); g.strokeStyle = L.L; g.lineWidth = 2; g.stroke(); }
  if (id === 'frost') { const m = J.sB; for (const [x, y, r, k] of [[-20, -26, 11, -.5], [-32, -8, 9, -1], [-6, -32, 8, -.1]]) { const P = new Path2D(), c = Math.cos(k * d), z = Math.sin(k * d); [[0, -r * 2], [r * .7, 0], [0, r], [-r * .7, 0]].forEach((v, i) => { const X = m[0] + d * x * .7 + v[0] * c - v[1] * z, Y = m[1] + y * .6 + v[0] * z + v[1] * c; i ? P.lineTo(X, Y) : P.moveTo(X, Y); }); P.closePath(); ink(P, 3, mix(L.c, f.c.deep, .35), rim, '#fff'); } }
  garb?.(g, f, J, ink, 1, body); ink(p.arm, 8.5 * rw, body); garb?.(g, f, J, ink, 2, body);
  if (th > 1.2 && !f.c.spec) { const P = new Path2D(); P.ellipse(J.sF[0], J.sF[1] - 3, 25 * s, 20 * s, 0, Math.PI, TAU); P.closePath(); ink(P, 5, mix(L.dim, '#05060d', .45)); g.lineCap = 'butt'; for (const [u, v, w, c] of [[.3, .72, 33 * s, rim], [.35, .67, 29 * s, mix(L.dim, '#05060d', .5)], [.49, .53, 29 * s, hi]]) line(g, [lerp2(J.eF, J.hF, u), lerp2(J.eF, J.hF, v)], w, c); g.lineCap = 'round'; }
  if (f.blade > .08) { // Frost's ice blade grows along the forearm
    const e = J.eF, h = J.hF, dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, B = 104 * f.blade * s, P = new Path2D(), pt = (u, v) => [h[0] + ux * u - uy * v, h[1] + uy * u + ux * v];
    [[-26, -7], [10, -11], [B * .6, -9], [B, 3], [B * .55, 8], [-20, 9]].forEach((v, i) => { const q = pt(v[0], v[1]); i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1]); }); P.closePath(); ink(P, 5, mix(L.E, '#ffffff', .35), L.E, '#ffffff'); line(g, [pt(-16, 0), pt(B * .85, 1)], 2, '#ffffff');
  }
  // eye
  if (!fl && J.turn < .8) {
    const [hx, hy] = J.head, ca = Math.cos(J.ang), sa = Math.sin(J.ang), hurt = f.state !== 'free' && f.state !== 'block' && f.state !== 'dash', sk = s * J.hk, E = (x, y) => [hx + (d * x * ca - y * sa) * sk, hy + (d * x * sa + y * ca) * sk];
    if (q > 0) { const e = E(13, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(glow(L.c), e[0] - 17, e[1] - 17, 34, 34); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const gone = f.hp <= 0 || f.state === 'down', glad = (f.cheer > 0 || f.scene?.S === WIN[id]) && id !== 'titan' && id !== 'shadow' && id !== 'frost' && !f.c.stern, blink = Math.floor(t + (id.length * 37)) % 215 < 6 && f.state === 'free' && !f.mv, face = FACE[f.mood];
    g.fillStyle = L.pale ? '#0a0a14' : '#fff'; if (!(f.c.eye || f.c.spec && tailor.eye)?.(g, f, E, face || gone || blink || hurt || glad || f.mv && f.mv.kind !== 'cine')) { g.beginPath(); (face && !(blink && f.mood !== 'glad') ? face : gone || blink ? [[4, 1], [21, 2], [21, 4.5], [5, 4]] : hurt ? [[5, 1], [21, -2], [20, 1], [6, 4]] : glad ? [[4, 5], [12, -5], [21, 4], [18, 6], [12, .5], [7, 7]] : f.mv ? [[1, -8], [23, 1], [18, 6], [8, 4]] : [[3, -5], [21, 2], [18, 7], [9, 5]]).forEach((v, i) => { const e = E(v[0], v[1]); i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]); }); g.closePath(); g.fill(); }
  }
  // element accents
  if (q > 0) {
    g.globalCompositeOperation = 'lighter';
    const hot = f.mv && f.mv.kind === 'special' || id === 'inferno' || f.energy >= 300;
    if (hot) for (const h of [J.hF, J.hB]) { const r = (34 + Math.sin(t * .4 + h[0]) * 5) * s; g.globalAlpha = .75; g.drawImage(glow(L.E), h[0] - r, h[1] - r, r * 2, r * 2); }
    if (id === 'voltage' && !still && (f.buff > 0 || Math.floor(t / 7) % 5 === 0)) { g.globalAlpha = .9; const js = [J.head, J.hF, J.kB, J.hB, J.kF, J.chest], i = Math.floor(t / 4) % 5; bolt(g, js[i], js[i + 1], L.L, 2, 12); if (f.buff > 0) bolt(g, js[(i + 2) % 6], js[(i + 4) % 6], L.c, 3, 18); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
/** Just the shape, cloth and hair included. */
export function silhouette(g, f, a, col) {
  if (f.hidden > 0) return; const J = solve(f, a, f.J), p = paths(J, f.c.thick), s = J.s; g.fillStyle = g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; for (const P of [p.back, p.body, p.arm]) { g.fill(P); g.stroke(P); }
  const garb = f.c.garb || f.c.spec && tailor.wear; if (garb) { const was = f.look; f.look = { ...was, c: col, L: col, S: col, SL: col, E: col, EL: col, paint: 1 }; [0, 1, 2].forEach(k => garb(g, f, J, P => { g.fillStyle = col; g.fill(P); }, k, col)); f.look = was; } if (HAIR[f.id]) g.fill(spikes(J, 27 * s, HAIR[f.id])); if (f.id === 'shadow') { const [A, , C] = f.chains; g.beginPath(); g.moveTo(J.chest[0], J.chest[1] - 8); for (const c of A) g.lineTo(c.x, c.y); for (let i = C.length - 1; i >= 0; i--) g.lineTo(C[i].x, C[i].y); g.fill(); } else for (const c of f.chains) g.fill(ribbon(c, 9 * s, .3));
}
/** A wet floor returns the figure itself, dim and in its own colour. Drawn flipped by the caller. */
export function mirror(g, f, al) { const p = paths(f.J, f.c.thick); g.globalAlpha = al; g.fillStyle = f.look.dim; g.fill(p.back); g.fill(p.body); g.fill(p.arm); g.globalAlpha = 1; }
export function bolt(g, a, b, c, w = 3, jag = 20, n = 7) {
  g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < n; i++) { const o = (Math.random() - .5) * 2 * jag; g.lineTo(a[0] + dx * i / n - dy / l * o, a[1] + dy * i / n + dx / l * o); } g.lineTo(b[0], b[1]); g.stroke();
}

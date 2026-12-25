// The wardrobe. Everything a made fighter can wear, drawn on the live skeleton so nothing is glued to a pose: pieces
// follow the joints, cloth hangs from chains, and each piece knows whether it belongs behind the body, over it or over the arm.
import { tailor, spikes, ribbon } from './rig.js';
import { glow, smoke } from './sprites.js';
import { mix } from '../game/characters.js';
import { sigil, sigilSprite } from './emblem.js';
const TAU = Math.PI * 2, L2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], hr = J => 27 * J.s * J.hk;
/** Head space: x forward, y up, in head radii. */
const H = (J, x, y) => { const c = Math.cos(J.ang), n = Math.sin(J.ang), d = J.d < 0 ? -1 : 1, r = hr(J), X = x * d * r, Y = -y * r; return [J.head[0] + X * c - Y * n, J.head[1] + X * n + Y * c]; };
const path = (pts, open) => { const P = new Path2D(); pts.forEach((p, i) => (!i ? P.moveTo(p[0], p[1]) : p.length > 4 ? P.bezierCurveTo(...p) : p.length > 2 ? P.quadraticCurveTo(...p) : P.lineTo(p[0], p[1]))); if (!open) P.closePath(); return P; }, blob = (p, r, q = r, a = 0) => { const P = new Path2D(); P.ellipse(p[0], p[1], r, q, a, 0, TAU); return P; };
/** A sleeve round part of a limb: from u to v along it, w wide at each end. */
const cuff = (a, b, u, v, w, z = w) => { const p = L2(a, b, u), q = L2(a, b, v), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return path([[p[0] + nx * w, p[1] + ny * w], [q[0] + nx * z, q[1] + ny * z], [q[0] - nx * z, q[1] - ny * z], [p[0] - nx * w, p[1] - ny * w]]); };
const line = (g, a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
const wraps = (g, a, b, w, c, n = 3, u0 = .34) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; for (let i = 0; i < n; i++) { const p = L2(a, b, u0 + i * .2), q = L2(a, b, u0 + i * .2 + .12); line(g, [p[0] + nx, p[1] + ny], [q[0] - nx, q[1] - ny], 4.5, c); } };
// ---- what hangs: [points, length] per chain, and how each one is held and blown about ----
const HANG = {
  neck: { scarf: [[9, 15]], twin: [[9, 15], [8, 13]], cape: [[8, 20], [8, 21], [8, 19]], mantle: [[6, 17], [6, 19], [6, 16]], ribbons: [[8, 13], [9, 13], [7, 13]] },
  head: { long: [[7, 13], [7, 14]], knot: [[6, 11]] },
  waist: { sash: [[6, 14], [5, 13]], tails: [[6, 18], [6, 16]], panels: [[5, 16], [5, 15]], cord: [[7, 12]] }
};
tailor.dress = (f, mk) => { const k = f.c.spec.look, C = f.hang = {}; f.chains = []; for (const part in HANG) { const l = HANG[part][k[part]]; if (l) f.chains.push(...(C[part] = l.map(q => mk(...q)))); } };
tailor.step = (f, J, t, d, up, chain) => {
  const C = f.hang, k = f.c.spec.look, w = Math.sin; if (C.neck) { const wide = k.neck === 'cape' || k.neck === 'mantle'; C.neck.forEach((c, i) => (wide ? chain(c, J.neck[0] - d * (6 + i * 9), J.neck[1] + 9 + i * 7, -d * (.16 + i * .3) + w(t * .06 + i) * .2, .6 - i * .06, .88) : chain(c, J.neck[0] - d * 12, J.neck[1] + 4, -d * (.4 + .2 * w(t * .05 + i)) + w(t * .11 + i * 2) * .2, .32 + w(t * .13 + i * 1.7) * .45 + i * .12, .88))); }
  if (C.head) { const a = k.head === 'knot' ? H(J, -.3, 1.25) : null; C.head.forEach((c, i) => { const p = a || H(J, -.72 - i * .14, .5 - i * .5); chain(c, p[0], p[1], -d * (.18 + i * .06) + w(t * .07 + i) * .12, .5, .86); }); }
  if (C.waist) C.waist.forEach((c, i) => chain(c, J.hip[0] - d * (k.waist === 'panels' ? 8 - i * 17 : 6 - i * 4), J.hip[1] - 2 * up, -d * (k.waist === 'panels' ? .04 : .14 + i * .1) + w(t * .06 + i * 2) * .16, k.waist === 'tails' ? .7 : .5, .88));
};
const cloak = (C, J, d, torn) => { const [A, B, Z] = C, P = new Path2D(), e = [A, B, Z].map(c => c.at(-1)), n = torn ? 30 : 9; P.moveTo(J.neck[0] + d * 12, J.neck[1] + 8); for (const c of A) P.lineTo(c.x, c.y); P.lineTo((e[0].x + e[1].x) / 2, (e[0].y + e[1].y) / 2 - n); if (torn) P.lineTo((e[0].x + e[1].x * 3) / 4, e[1].y - 4); P.lineTo(e[1].x, e[1].y + 8); P.lineTo((e[1].x + e[2].x) / 2, (e[1].y + e[2].y) / 2 - n); P.lineTo(e[2].x, e[2].y); for (let i = Z.length - 1; i >= 0; i--) P.lineTo(Z[i].x, Z[i].y); P.closePath(); return P; };
const AURA = {
  haze(g, f, J, t, c) { for (let i = 0; i < 3; i++) { const a = t * .013 + i * 2.1, r = (96 + i * 14) * J.s; g.globalAlpha = .34; g.drawImage(smoke(c), J.hip[0] + Math.cos(a) * 26 - r, J.hip[1] - 20 + Math.sin(a * 1.3) * 22 - r, r * 2, r * 2); } },
  motes(g, f, J, t, c) { for (let i = 0; i < 9; i++) { const u = (t * .006 + i * .381) % 1, x = J.x + Math.sin(i * 2.4 + u * 3) * (44 + i * 5), y = J.y - u * 230, r = 5 + (i % 3) * 3; g.globalAlpha = Math.sin(u * Math.PI) * .9; g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); } },
  rings(g, f, J, t, c, l) { for (let i = 0; i < 3; i++) { const u = (t * .009 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * .8; g.strokeStyle = i % 2 ? c : l; g.lineWidth = 2.4; g.beginPath(); g.ellipse(J.x, J.y - u * 190, 66 - u * 22, 14 - u * 5, 0, 0, TAU); g.stroke(); } },
  runes(g, f, J, t, c, l) { const s = sigilSprite({ sym: f.c.spec.emblem.sym, frame: 'none' }, c, c); for (let i = 0; i < 5; i++) { const a = t * .012 + i * TAU / 5, z = Math.sin(a), r = 9 + z * 3; g.globalAlpha = .5 + z * .35; g.drawImage(s, J.chest[0] + Math.cos(a) * 92 * J.s - r, J.chest[1] + 8 + z * 26 - r, r * 2, r * 2); } g.globalAlpha = .4; g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.ellipse(J.chest[0], J.chest[1] + 8, 92 * J.s, 26, 0, 0, TAU); g.stroke(); },
  tongues(g, f, J, t, c) { for (const [k, i] of [['kB', 0], ['hip', 1], ['chest', 2], ['head', 3], ['kF', 4]]) { const p = J[k], h = (74 + 16 * Math.sin(t * .2 + i * 2)) * J.s, w = 26 * J.s, x = p[0] - J.d * 9; g.globalAlpha = .34; g.fillStyle = c; g.beginPath(); g.moveTo(x - w, p[1] + 10); g.quadraticCurveTo(x - w * .9, p[1] - h * .5, x + Math.sin(t * .16 + i) * 14, p[1] - h); g.quadraticCurveTo(x + w * .9, p[1] - h * .4, x + w, p[1] + 10); g.fill(); } },
  orbit(g, f, J, t, c, l) { for (let i = 0; i < 4; i++) { const a = t * .034 + i * TAU / 4, x = J.chest[0] + Math.cos(a) * 78 * J.s, y = J.chest[1] + 6 + Math.sin(a) * 30 + Math.cos(a) * 16, r = 13 + Math.sin(a) * 4; g.globalAlpha = .95; g.drawImage(glow(i % 2 ? c : l), x - r, y - r, r * 2, r * 2); } }
};
/** k: 0 behind the body, 1 over the body, 2 over the near arm. */
tailor.wear = (g, f, J, ink, k, body) => {
  const K = f.c.spec.look, { S, SL, E, EL, c, L } = f.look, s = J.s, d = J.d < 0 ? -1 : 1, t = f.lookT, C = f.hang || {}, flat = !f.look.paint, dark = mix(S, '#06060f', .72), th = Math.min(1.25, f.c.thick) * s, second = (P, w = 4, fill = dark, hi = SL) => ink(P, w, fill, S, hi);
  if (k === 0) {
    if (AURA[K.aura] && flat) { g.globalCompositeOperation = 'lighter'; AURA[K.aura](g, f, J, t, E, EL); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (C.neck) { if (K.neck === 'cape' || K.neck === 'mantle') second(cloak(C.neck, J, d, K.neck === 'mantle'), 4, dark, null); else C.neck.forEach((q, i) => ink(ribbon(q, (K.neck === 'ribbons' ? 4.5 : i ? 7 : 9) * s, K.neck === 'ribbons' ? .7 : .15), 3, i ? mix(S, '#06060f', .4) : S, i ? S : SL, null)); }
    if (C.waist) C.waist.forEach((q, i) => (K.waist === 'cord' ? line2(g, q, S, SL) : second(ribbon(q, ({ sash: 8, tails: 13, panels: 11 })[K.waist] * s, K.waist === 'tails' ? .5 : K.waist === 'panels' ? .9 : .2), 3, i ? mix(S, '#06060f', .6) : dark, null)));
    if (C.head) C.head.forEach((q, i) => second(ribbon(q, (K.head === 'long' ? 15 - i * 3 : 8) * s, .25), 3.5, mix(S, '#06060f', .5), null));
    if (K.head === 'halo') { const p = H(J, -.12, .1), r = hr(J) * 1.72, a = t * .01; g.save(); g.translate(p[0], p[1]); g.rotate(J.ang); g.lineWidth = 5; g.strokeStyle = S; g.beginPath(); g.ellipse(0, 0, r, r, 0, 0, TAU); g.stroke(); g.lineWidth = 2; g.strokeStyle = SL; g.stroke(); for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; line(g, [Math.cos(q) * r * 1.08, Math.sin(q) * r * 1.08], [Math.cos(q) * r * 1.25, Math.sin(q) * r * 1.25], 4, S); } g.restore(); }
    if (K.shoulders !== 'none' && K.shoulders !== 'single') shoulder(K.shoulders, J.sB, J, d, s * .86, second, S, dark, t, 1);
    limb(g, K, J, 'B', th, second, S, SL, dark, d);
  }
  if (k === 1) {
    hat(g, f, K, J, second, body, ink, t, d, s); limb(g, K, J, 'L', th, second, S, SL, dark, d);
    const m = L2(J.hip, J.chest, .7), v = [J.chest[0] - J.hip[0], J.chest[1] - J.hip[1]], n = Math.hypot(...v) || 1, U = (a, b) => [m[0] + (-v[1] / n * a * d + v[0] / n * b) * s, m[1] + (v[0] / n * a * d + v[1] / n * b) * s];
    switch (K.chest) {
      case 'core': { const u = 1 + .12 * Math.sin(t * .09); second(blob(m, 12 * s), 3, '#05060d'); if (flat) { g.globalCompositeOperation = 'lighter'; const r = 34 * s * u; g.drawImage(glow(E), m[0] - r, m[1] - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; } g.fillStyle = EL; g.fill(blob(m, 6.5 * s * u)); break; }
      case 'sigil': sigil(g, f.c.spec.emblem, m[0], m[1], 19 * s, S, SL); break;
      case 'straps': line(g, U(-14, 22), U(15, -26), 6, S); line(g, U(14, 22), U(-13, -26), 6, S); line(g, U(-14, 22), U(15, -26), 2, SL); second(blob(m, 5.5 * s), 2.4, dark); break;
      case 'ribs': for (let i = 0; i < 3; i++) { const P = path([U(-15, 14 - i * 15), [...U(4, 8 - i * 15), ...U(17, 17 - i * 14)]], 1); g.strokeStyle = S; g.lineWidth = 4.4; g.stroke(P); g.strokeStyle = SL; g.lineWidth = 1.6; g.stroke(P); } break;
      case 'plate': second(path([U(-17, 22), U(-5, 26), U(18, 20), U(21, 0), U(5, -24), U(-12, -18)]), 4); line(g, U(4, 22), U(5, -20), 2.4, S); break;
      case 'seam': { const a = L2(J.hip, J.chest, .05); g.strokeStyle = E; g.lineWidth = 6; const P = path([[a[0] + d * 6, a[1]], [...U(14, 0), ...U(3, 30)]], 1); g.stroke(P); g.strokeStyle = EL; g.lineWidth = 2.4; g.stroke(P); break; }
    }
    if (K.waist !== 'none') { const a = L2(J.hip, J.chest, .04), P = cuff(J.hip, J.chest, .0, .15, 17 * th); second(P, 3); if (K.waist === 'sash') second(blob([a[0] - d * 13 * s, a[1]], 7 * s), 3, S); }
    if (['scarf', 'twin', 'ribbons'].includes(K.neck)) { const n0 = J.neck; g.strokeStyle = mix(S, '#06060f', .4); g.lineWidth = 15 * s; g.beginPath(); g.moveTo(n0[0] - d * 15, n0[1] + 6); g.quadraticCurveTo(n0[0], n0[1] + 17, n0[0] + d * 17, n0[1] + 2); g.stroke(); g.strokeStyle = S; g.lineWidth = 9 * s; g.stroke(); g.strokeStyle = SL; g.lineWidth = 2; g.stroke(); }
    if (K.neck === 'collar') second(path([[J.chest[0] - d * 22 * s, J.chest[1] + 4], H(J, -1.24, .34), H(J, -.86, -.62), [...H(J, .1, -1.5), ...H(J, .98, -.72)], H(J, 1.2, -.36), [J.chest[0] + d * 20 * s, J.chest[1] + 2]]), 4);
    if (K.neck === 'cape' || K.neck === 'mantle') { const a = [J.chest[0] + d * 12 * s, J.chest[1] - 6]; line(g, [J.neck[0] - d * 14, J.neck[1] + 6], a, 9 * s, S); second(blob(a, 6 * s), 3, SL); }
  }
  if (k === 2) { limb(g, K, J, 'F', th, second, S, SL, dark, d); if (K.shoulders !== 'none') shoulder(K.shoulders === 'single' ? 'plates' : K.shoulders, J.sF, J, d, s * (K.shoulders === 'single' ? 1.2 : 1), second, S, dark, t, 0); }
};
const line2 = (g, q, S, SL) => { const P = new Path2D(); P.moveTo(q[0].x, q[0].y); for (const p of q) P.lineTo(p.x, p.y); g.strokeStyle = S; g.lineWidth = 7; g.stroke(P); g.strokeStyle = SL; g.lineWidth = 2; g.stroke(P); const e = q.at(-1); g.fillStyle = SL; g.beginPath(); g.arc(e.x, e.y, 6, 0, TAU); g.fill(); };
function shoulder(kind, p, J, d, s, second, S, dark, t, far) {
  const x = p[0], y = p[1]; if (kind === 'plates') { const P = new Path2D(); P.ellipse(x, y - 3, 23 * s, 19 * s, 0, Math.PI, TAU); P.lineTo(x + 18 * s, y + 6 * s); P.lineTo(x - 18 * s, y + 6 * s); P.closePath(); second(P, 4); }
  else if (kind === 'spines') for (const [a, l] of [[-.75, 24], [-.2, 32], [.35, 24]]) { const q = a * d - .25 * d, X = Math.sin(q), Y = -Math.cos(q); second(path([[x - Y * 6 * s, y + X * 6 * s - 4], [x + X * l * s, y + Y * l * s - 4], [x + Y * 6 * s, y - X * 6 * s - 4]]), 3); }
  else if (kind === 'feathers') for (let i = 0; i < 5; i++) { const a = -d * (1.9 - i * .42), l = (30 - i * 3) * s, w = Math.sin(t * .06 + i) * .06; second(blob([x + Math.sin(a + w) * l * .55, y - Math.cos(a + w) * l * .55], l * .55, 6 * s, a + w - Math.PI / 2), 2.6, i % 2 ? dark : S, null); }
  else if (kind === 'shards') for (const [ox, oy, r, q] of [[-13, -18, 10, -.5], [2, -25, 12, -.1], [15, -16, 8, .4]]) { const c = Math.cos(q * d), z = Math.sin(q * d), b = Math.sin(t * .05 + ox) * 2; second(path([[0, -r * 2], [r * .7, 0], [0, r], [-r * .7, 0]].map(v => [x + d * ox * s + (v[0] * c - v[1] * z) * s, y + oy * s + b + (v[0] * z + v[1] * c) * s])), 2.6); }
  else if (kind === 'discs') { second(blob([x, y - 14 * s], 17 * s, 8 * s, -.3 * d), 3.4); second(blob([x, y - 20 * s], 10 * s, 4.6 * s, -.3 * d), 2.6, S); }
}
function limb(g, K, J, side, th, second, S, SL, dark, d) {
  const arm = side !== 'L', e = side === 'F' ? J.eF : J.eB, h = side === 'F' ? J.hF : J.hB; // B: far arm and far leg together, L: near leg, F: near arm
  if (arm) switch (K.arms) {
    case 'wraps': wraps(g, e, h, 13 * th, S); break; case 'bracers': second(cuff(e, h, .28, .82, 14 * th, 16 * th), 3.4); line(g, L2(e, h, .34), L2(e, h, .76), 2.4, S); break;
    case 'gauntlets': second(cuff(e, h, .3, .96, 14 * th, 20 * th), 4); second(blob(h, 18 * th * J.hn), 4); break; case 'rings': for (const u of [.4, .62, .84]) second(cuff(e, h, u, u + .07, 15 * th), 2.4, S); break;
    case 'claws': { second(cuff(e, h, .55, .94, 13 * th, 16 * th), 3); const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, X = dx / l, Y = dy / l; for (const q of [-.6, 0, .6]) { const c = Math.cos(q), n = Math.sin(q), ux = X * c - Y * n, uy = X * n + Y * c; second(path([[h[0] + ux * 9 - uy * 5, h[1] + uy * 9 + ux * 5], [h[0] + ux * 33 * th, h[1] + uy * 33 * th], [h[0] + ux * 9 + uy * 5, h[1] + uy * 9 - ux * 5]]), 2, SL, null); } break; }
  }
  if (side === 'F') return; const kn = side === 'L' ? J.kF : J.kB, ft = side === 'L' ? J.fF : J.fB, to = side === 'L' ? J.tF : J.tB;
  switch (K.legs) {
    case 'boots': second(cuff(kn, ft, .42, 1.02, 13 * th, 12 * th), 3.6); second(cuff(ft, to, -.35, 1.25, 11 * th, 9 * th), 3.6); second(cuff(kn, ft, .36, .5, 16 * th), 3, S); break;
    case 'greaves': second(cuff(kn, ft, .08, .84, 15 * th, 12 * th), 3.6); second(blob(kn, 13 * th), 3.4); break; case 'wraps': wraps(g, kn, ft, 13 * th, S, 3, .4); break;
    case 'anklets': second(cuff(kn, ft, .74, .86, 14 * th), 2.6, S); second(cuff(kn, ft, .92, 1, 13 * th), 2.6, S); break;
    case 'talons': { second(cuff(kn, ft, .5, 1, 12 * th, 12 * th), 3); const dx = to[0] - ft[0], dy = to[1] - ft[1]; for (const q of [-.35, .25]) second(path([[to[0] - dy * .3, to[1] + dx * .3], [to[0] + dx * 1.3 - dy * q, to[1] + dy * 1.3 + dx * q], [to[0] + dy * .3, to[1] - dx * .3]]), 2, SL, null); break; }
  }
}
function hat(g, f, K, J, second, body, ink, t, d, s) {
  const r = hr(J), S = f.look.S, SL = f.look.SL, lag = f.hair;
  switch (K.head) {
    case 'spikes': ink(spikes(J, r, [[-2, 24, .26], [-1.52, 40, .28], [-1.02, 46, .28], [-.5, 40, .26], [0, 28, .24]], .2, t, lag), 4.5, mix(S, '#06060f', .5), S, SL); break;
    case 'crest': ink(spikes(J, r, [[-1.5, 26, .3], [-1.05, 44, .3], [-.6, 56, .3], [-.15, 50, .28], [.26, 30, .24]], 0, t, lag), 4, S, SL, null); break;
    case 'long': ink(spikes(J, r, [[-1.9, 18, .5], [-1.2, 22, .5], [-.5, 20, .5], [.15, 15, .42]], 0, t, lag), 4.5, mix(S, '#06060f', .5), S, null); break;
    case 'knot': { const p = H(J, -.3, 1.18); second(path([H(J, -.98, .3), [...H(J, -.8, 1.12), ...H(J, .1, 1.1)], [...H(J, .7, 1), ...H(J, .9, .46)], [...H(J, .1, .9), ...H(J, -.98, .3)]]), 3); second(blob(p, 10 * s), 3); break; }
    case 'horns': for (const [x, k] of [[-.42, .86], [.36, 1]]) second(path([H(J, x - .2, .86), [...H(J, x - .3, 1.7), ...H(J, x + .55 * k, 2.15 * k)], [...H(J, x + .34, 1.5), ...H(J, x + .26, .9)]]), 3); break;
    case 'antlers': for (const [x, k] of [[-.4, .84], [.22, 1]]) for (const [w, c] of [[8, S], [3, SL]]) { g.strokeStyle = c; g.lineWidth = w * s; const P = (a, b) => H(J, x + a * k, .8 + b * k); g.stroke(path([P(0, 0), [...P(-.3, .8), ...P(.1, 1.6)]], 1)); g.stroke(path([P(-.13, .6), P(-.62, 1.15)], 1)); g.stroke(path([P(-.1, .95), P(.5, 1.35)], 1)); } break;
    case 'crown': second(path([H(J, -.84, .62), H(J, -.98, 1.42), H(J, -.46, 1.08), H(J, 0, 1.7), H(J, .46, 1.08), H(J, .98, 1.42), H(J, .84, .62)]), 3.6); g.fillStyle = f.look.E; g.fill(blob(H(J, 0, 1.02), 4.6 * s)); break;
    case 'hood': second(path([H(J, .62, -1), [...H(J, -.6, -1.5), ...H(J, -1.22, -.5)], [...H(J, -1.5, .5), ...H(J, -.95, 1.35)], [...H(J, .3, 1.55), ...H(J, .98, .7)], [...H(J, .3, .5), ...H(J, .22, -.1)], [...H(J, .2, -.6), ...H(J, .62, -1)]]), 4); break;
    case 'brim': second(path([H(J, -1.7, .34), [...H(J, -.4, .82), ...H(J, 1.75, .5)], [...H(J, .4, .34), ...H(J, -1.7, .34)]]), 4); second(path([H(J, -.76, .6), [...H(J, -.8, 1.5), ...H(J, -.1, 1.55)], [...H(J, .7, 1.5), ...H(J, .74, .62)]]), 4); g.stroke(path([H(J, -.76, .74), H(J, .74, .76)], 1)); break;
    case 'fins': for (const [y, l] of [[.72, 1.5], [.18, 1.75], [-.36, 1.35]]) second(path([H(J, -.5, y + .3), H(J, -.6 - l * .85, y + .62), H(J, -.82, y - .16)]), 3); break;
    case 'halo': { const p = H(J, .42, .72); second(path([[p[0], p[1] - 7], [p[0] + 5, p[1]], [p[0], p[1] + 7], [p[0] - 5, p[1]]]), 2, SL); break; }
    case 'blaze': { const A = [[-2, 24, .34], [-1.45, 42, .36], [-.9, 50, .36], [-.35, 56, .34], [.15, 38, .3], [.55, 24, .26]]; ink(spikes(J, r, A, 1, t, lag), 4.5, S, f.look.E, null); const P = spikes(J, r * .94, A.slice(1, 5).map(a => [a[0], a[1] * .55, a[2] * .68]), 1.2, t * 1.2, lag); g.fillStyle = SL; g.fill(P); break; }
  }
}
/** Eyes, in head space. White unless the body is pale. */
const EYES = { keen: [[3, -5], [21, 2], [18, 7], [9, 5]], calm: [[4, 0], [21, 0], [19, 5], [8, 5]], slit: [[3, -1], [23, -3], [21, 1], [6, 3]] };
tailor.eye = (g, f, E, shape) => { const k = f.c.spec.look.eyes, oval = (x, y, a, b) => { g.beginPath(); for (let i = 0; i < 14; i++) { const p = E(x + Math.cos(i * TAU / 14) * a, y + Math.sin(i * TAU / 14) * b); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); }; if (shape) return false; if (k === 'round') { oval(13, 0, 5.4, 6.6); g.fill(); oval(3.5, 0, 3.6, 5.6); g.fill(); } else if (k === 'single') { oval(11, 0, 9.5, 9.5); g.fill(); const c = g.fillStyle; g.fillStyle = f.look.E; oval(13, 0, 4.4, 4.4); g.fill(); g.fillStyle = c; } else if (k === 'hollow') { g.lineWidth = 3.4; g.strokeStyle = g.fillStyle; oval(13, 0, 6.6, 6.6); g.stroke(); } else if (k === 'band') { const c = g.fillStyle; g.fillStyle = f.look.E; poly(g, [[-4, -5], [25, -4], [24, 5], [-4, 4]].map(p => E(...p))); g.fillStyle = c; poly(g, [[4, -2], [23, -1.4], [22, 2], [4, 1.4]].map(p => E(...p))); } else poly(g, EYES[k].map(p => E(...p))); return true; };
const poly = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };

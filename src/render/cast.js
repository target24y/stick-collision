// Everyone in the story who is not one of the six. Same skeleton and ink as the fighters, so they belong in the
// same drawing; what sets them apart is posture, a costume and one shape you could recognise as a shadow.
import { CHARS } from '../game/characters.js';
import { LOCO } from '../game/choreo.js';
import { V } from '../game/poses.js';
import { spikes } from './rig.js';
import { glow } from './sprites.js';
const TAU = Math.PI * 2, mid = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const path = pts => { const P = new Path2D(); pts.forEach((p, i) => i ? p.length > 2 ? P.quadraticCurveTo(...p) : P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); P.closePath(); return P; };
/** A long skirt or coat that hangs from the hips, reaches the ankles and sways a little. */
const gown = (f, J, w0, w1, drop = 0) => { const s = J.s, d = J.d < 0 ? -1 : 1, y = Math.max(J.fF[1], J.fB[1]) + 7 * s - drop * s, x0 = Math.min(J.fF[0], J.fB[0], J.hip[0]) - w1 * s, x1 = Math.max(J.fF[0], J.fB[0], J.hip[0]) + w1 * s, q = Math.sin(f.lookT * .05) * 4, c = J.chest, h = J.hip; return path([[c[0] - w0 * s, c[1]], [c[0] + w0 * s, c[1]], [h[0] + w0 * s * 1.05, h[1], x1 + q, y], [(x0 + x1) / 2 + q, y + 5 * s, x0 + q, y], [h[0] - w0 * s * 1.05, h[1], c[0] - w0 * s, c[1]]]); };
/** Head space: x forward, y up, in units of the head's own radius. */
const H = (J, x, y, r = 27) => { const c = Math.cos(J.ang), n = Math.sin(J.ang), d = J.d < 0 ? -1 : 1, X = x * d * r * J.s, Y = -y * r * J.s; return [J.head[0] + X * c - Y * n, J.head[1] + X * n + Y * c]; };
const blob = (p, r) => { const P = new Path2D(); P.arc(p[0], p[1], r, 0, TAU); return P; };
const line = (g, a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
const band = (g, J, y, w, c) => { const a = H(J, -.96, y), b = H(J, 1, y); line(g, a, b, w, c); };
const GARB = {
  marrow(g, f, J, ink, k, body) {
    if (k === 1) { ink(gown(f, J, 17, 13, 16), 5, body); line(g, [J.hip[0] - 17 * J.s, J.hip[1] - 6 * J.s], [J.hip[0] + 17 * J.s, J.hip[1] - 6 * J.s], 5, f.look.c); ink(spikes(J, 25 * J.s, [[1.95, 34, .3], [2.35, 46, .3], [2.75, 30, .3]]), 4, '#e9e2cf', '#fff8e4', null); ink(spikes(J, 26 * J.s, [[-1.5, 15, .3], [-1.95, 20, .3]]), 3, '#e9e2cf', '#fff8e4', null); const a = H(J, .46, .06), b = blob(a, 8.5 * J.s); g.strokeStyle = f.look.L; g.lineWidth = 2; g.stroke(b); }
  },
  pell(g, f, J, ink, k) {
    if (k === 0) { ink(blob(H(J, -.95, .62), 13 * J.s), 4, f.look.top); line(g, mid(J.hip, J.chest, .1), [J.hip[0] - J.d * 20, J.hip[1] + 46 * J.s], 4, f.look.c); }
    if (k === 1) { const s = J.s, w = 13 * s; ink(path([[J.chest[0] - w, J.chest[1] + 14], [J.chest[0] + w, J.chest[1] + 14], [J.hip[0] + w * 1.4, J.hip[1] + 30 * s], [J.hip[0] - w * 1.4, J.hip[1] + 30 * s]]), 3, '#143c3a', f.look.c, null); band(g, J, .5, 6, f.look.L); for (const x of [.36, .86]) { const p = H(J, x, .52); g.fillStyle = '#0b1c22'; g.fill(blob(p, 8 * s)); g.strokeStyle = f.look.L; g.lineWidth = 2.4; g.stroke(blob(p, 8 * s)); } }
  },
  tam(g, f, J, ink, k) { if (k === 1) { ink(spikes(J, 26 * J.s, [[-.5, 26, .3], [0, 34, .3], [.5, 22, .3]], .1, f.lookT, f.hair), 4, f.look.c, f.look.L, null); line(g, H(J, -.3, -1.05), H(J, .75, -.95), 7, '#e24a3a'); } },
  wren(g, f, J, ink, k) { if (k === 0) for (const y of [-.1, -.1]) { const a = H(J, -1, y), P = path([[a[0], a[1] - 4], [a[0] - J.d * 24 * J.s, a[1] + 6, a[0] - J.d * 16 * J.s, a[1] + 34 * J.s], [a[0] - J.d * 4, a[1] + 16, a[0] + 2, a[1] + 6]]); ink(P, 3, f.look.top, f.look.c, null); } if (k === 1) { ink(gown(f, J, 14, 12, 26), 4, f.look.dim, f.look.c, null); ink(path([H(J, -1.05, .3), H(J, -.7, 1.25), [...H(J, .4, 1.6), ...H(J, .98, .42)]]), 4, '#f4fbff', f.look.L, null); ink(blob(H(J, .1, 1.35), 7 * J.s), 3, '#ffffff', f.look.L, null); } },
  cantor(g, f, J, ink, k, body) {
    if (k === 0) { // a tuning comb: six tines, and the longest one is missing its note
      const p = Math.sin(f.lookT * .04) * .5 + .5; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + p * .2; const R = 92 * J.s; g.drawImage(glow('#ffd98a'), J.head[0] - R, J.head[1] - R, R * 2, R * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      [-1.05, -.62, -.2, .22, .62, 1.02].forEach((a, i) => { const c = J.ang + a - J.d * .15, l = [40, 52, 60, 58, 50, 24][i] * J.s, x = Math.sin(c), y = -Math.cos(c); line(g, [J.head[0] + x * 24 * J.s, J.head[1] + y * 24 * J.s], [J.head[0] + x * (24 * J.s + l), J.head[1] + y * (24 * J.s + l)], 5, f.look.c); line(g, [J.head[0] + x * 26 * J.s, J.head[1] + y * 26 * J.s], [J.head[0] + x * (22 * J.s + l), J.head[1] + y * (22 * J.s + l)], 2, '#fff8e0'); });
    }
    if (k === 1) { ink(gown(f, J, 15, 34), 6, body); const n = J.neck; g.strokeStyle = f.look.L; g.lineWidth = 5; g.beginPath(); g.arc(n[0], n[1] - 2, 15 * J.s, .2, Math.PI - .2); g.stroke(); const h = gown(f, J, 15, 34); g.save(); g.clip(h); g.globalAlpha = .5; for (let i = -2; i < 3; i++) line(g, [J.hip[0] + i * 5, J.hip[1]], [J.hip[0] + i * 25 + Math.sin(f.lookT * .05 + i) * 5, J.hip[1] + 150], 2, f.look.c); g.restore(); }
  },
  aren(g, f, J, ink, k) { if (k === 1) { ink(spikes(J, 26 * J.s, [[-1.4, 16, .34], [-.8, 24, .34], [-.2, 28, .34], [.4, 18, .3]], 0, 0, f.hair), 4, '#6a5230', f.look.L, null); line(g, H(J, -.2, -1.2), H(J, .5, -1.05), 6, f.look.L); } },
  queen(g, f, J, ink, k, body) { if (k === 1) ink(gown(f, J, 15, 30), 6, body); if (k === 1) ink(path([H(J, -.8, .7), H(J, -.92, 1.6), H(J, -.4, 1.2), H(J, 0, 1.85), H(J, .4, 1.2), H(J, .92, 1.6), H(J, .8, .7)]), 4, '#dff6ff', '#ffffff', null); },
  baker(g, f, J, ink, k) { if (k === 1) { const p = H(J, 0, 1.1); for (const [x, y, r] of [[-12, 4, 13], [2, -6, 15], [14, 4, 12]]) ink(blob([p[0] + x, p[1] + y], r * J.s), 3, '#f4fbff', '#ffffff', null); band(g, J, .72, 9, '#f4fbff'); } if (k === 2) { const m = mid(J.hF, J.hB, .5); g.fillStyle = '#9a7a52'; g.fillRect(m[0] - 44, m[1] - 8, 88, 7); g.fillStyle = '#e8b870'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(m[0] - 32 + i * 16, m[1] - 14, 9, 7, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(m[0] + 40, m[1] - 78, 10, 7, .6, 0, TAU); g.fill(); } },
  bride(g, f, J, ink, k, body) { if (k === 0) { const a = H(J, -.7, .7); ink(path([a, [a[0] - J.d * 60, a[1] + 40, a[0] - J.d * 52, a[1] + 150 * J.s], [a[0] - J.d * 10, a[1] + 120 * J.s], [a[0] - J.d * 18, a[1] + 40, a[0], a[1]]]), 2, 'rgba(240,252,255,.5)', '#ffffff', null); } if (k === 1) ink(gown(f, J, 14, 28), 5, body); if (k === 1) for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ffc4d4' : '#ffffff'; g.fill(blob(H(J, -.8 + i * .38, .95 - Math.abs(i - 2) * .1), 5.5 * J.s)); } },
  guard(g, f, J, ink, k) { if (k === 0) { const h = J.hB; line(g, [h[0], h[1] - 120], [h[0], h[1] + 90], 5, f.look.c); ink(path([[h[0] - 9, h[1] - 118], [h[0], h[1] - 156], [h[0] + 9, h[1] - 118]]), 3, '#e6fbff', '#ffffff', null); } if (k === 1) ink(path([H(J, -1.06, .1), H(J, -.86, 1), [...H(J, 0, 1.7), ...H(J, .9, 1)], H(J, 1.08, .34), H(J, .2, .42)]), 4, f.look.dim, f.look.c, null); },
  sleeper(g, f, J, ink, k) { if (k === 1) ink(spikes(J, 26 * J.s, [[-1.2, 22, .5], [-.4, 16, .4]]), 3, f.look.top, f.look.c, null); },
  villager(g, f, J, ink, k, body) { if (k === 1) { ink(gown(f, J, 16, 10, 40), 4, body); line(g, H(J, -.98, .3), H(J, .98, .56), 9, f.look.c); ink(path([H(J, -.95, .3), [...H(J, -.1, 1.7), ...H(J, .95, .56)]]), 3, f.look.dim, f.look.c, null); } }
};
const calm = V([0, 118, .03, .02, 12, -74, -11, -74, 15, 0, -15, 0]), bent = V([-2, 108, .3, -.12, 18, -62, 2, -66, 16, 0, -16, 0]), small = V([0, 116, .02, -.06, 14, -70, -13, -70, 14, 0, -14, 0]);
const make = (id, name, role, color, light, deep, scale, thick, idle, walk, like = 'frost', element = 'none') => { CHARS[id] = { name, role, color, light, deep, element, skins: [[color, light]], scale, thick, hp: 100, pow: 1, walk, jump: 20, dash: 16, airJumps: 0, bars: {}, moves: {}, garb: GARB[id] || GARB.villager, cast: 1 }; LOCO[id] = { ...LOCO[like], idle, fid: [idle, idle] }; };
make('marrow', 'Old Marrow', 'Keeper of the temple', '#c9a45c', '#ffeec2', '#2c210c', .92, .98, bent, 2.6);
make('pell', 'Pell', 'Engineer, and the sensible one', '#35cfae', '#d2fff2', '#07332c', .95, .94, calm, 3.6);
make('tam', 'Tam', 'Aged eight, goat authority', '#ff9d5c', '#ffe6cc', '#45200a', .62, 1.04, small, 3.4);
make('wren', 'Wren', 'Aged seven, for nine hundred years', '#8fd8ff', '#ffffff', '#123a5c', .6, 1.02, small, 3.2);
make('cantor', 'The Cantor', 'Who kept the six in tune', '#ffcf7a', '#fff6dc', '#3a2408', 1.1, .9, V([0, 120, 0, .06, 22, -52, 4, -56, 8, 0, -10, 0]), 2.8);
make('aren', 'Aren', 'The ringer of the bell', '#ffe0a6', '#ffffff', '#3c2c10', .98, .92, calm, 4.6, 'phantom');
make('queen', 'The Queen of Ysmere', 'One hand held out', '#a8e4f6', '#ffffff', '#1c4460', 1.05, .92, V([2, 114, .14, 0, 78, -4, -30, -40, 30, 0, -22, 0]), 0);
make('baker', 'Halden', 'Baker of Ysmere', '#b9dcee', '#ffffff', '#1f4058', 1, 1.14, V([-2, 98, .1, -.2, 38, -24, 34, -22, 26, 0, -26, 0]), 0);
make('bride', 'Ansa', 'Eight minutes to noon', '#cfeaf6', '#ffffff', '#2a4a62', .96, .9, V([-2, 116, -.12, -.2, 34, -30, 12, -28, 14, 0, -14, 0]), 0);
make('groom', 'Teo', 'In the middle of a joke', '#9cc6de', '#f4fcff', '#17354e', 1, .96, V([4, 114, .12, 0, 46, 10, -12, -66, 22, 0, -18, 0]), 0);
make('guard', 'The Sneezing Guard', 'Nearly there', '#93b8d8', '#f4fcff', '#142c4a', 1.03, 1.06, V([-4, 98, -.3, -.4, 24, -4, -22, -36, 24, 0, -20, 0]), 0);
make('sleeper', 'One of the Hushed', 'Asleep', '#7a4fd0', '#d9c4ff', '#170a30', .96, .9, calm, 2.4, 'shadow');
make('villager', 'A villager', 'Cinderfall', '#d8845c', '#ffe2cc', '#381a0c', .95, 1, calm, 3);
for (const id of ['groom']) CHARS[id].garb = null; CHARS.aren.garb = GARB.aren;
/** Echoes are what the Bell remembers of someone: the right shape, in the wrong light. */
export const ECHO = 3; for (const id of ['phantom', 'titan', 'shadow', 'voltage', 'frost', 'inferno']) CHARS[id].skins.push(['#f2d59a', '#fffdf2']);
export const CAST = ['marrow', 'pell', 'tam', 'wren', 'cantor', 'aren', 'queen', 'baker', 'bride', 'groom', 'guard', 'sleeper', 'villager'];

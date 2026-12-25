// TARGET, the Seventh Signature. Written by hand from top to bottom like the six, and kept in one file because he came
// later: how he moves, what he can do, how he arrives, leaves and gathers himself. Drawing lives in render/target.js.
//
// He fights the way somebody writes a proof. Straight lines, nothing wasted, one hand behind his back. His strikes draw
// a figure (line, upright, angle, circle, point) and his power is arithmetic: he leaves a point in the air, and
// everything he does afterwards is answered from it.
import { CHARS, L, H, LAUNCH, AIR, SPIKE, S, FIN, AWAY, attach } from './characters.js';
import { MOVES, LOCO, FINISH, A, L as loco, settle } from './choreo.js';
import { ENTER, WIN, CINE, scene } from './scenes.js';
import { COMBOS } from './combos.js';
import { WALL } from './spacing.js';
export const TARGET = 'target';
/** The six Currents, in the order the bell plays them: Weight, Ember, Hush, Still, Spark, Drift. */
export const SIX = ['#ff9a4a', '#ff6a58', '#b27cff', '#8fe9ff', '#ffe04a', '#5cb4ff'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), own = (m, f, form) => m.zones.find(z => z.owner === f && z.form === form && !z.gone);
const field = (f, m, o) => { const z = { kind: 'art', fam: 'convergence', owner: f, age: 0, x: f.x, y: f.y, dir: f.dir, color: f.tint[0], light: f.tint[1], gold: f.color, r: 0, ...o }; m.zones.push(z); m.emit('cast', f, 'art', o.form); return z; };
const pulse = (z, m, e, o, from) => m.strike(z.owner, e, { kind: 'special', fromShot: 1, stun: 26, rx: 'gut', kb: [2, 0], ...o }, from, { shot: 1, stop: o.stop ?? 3 });
MOVES.target = {
  // the line, the upright, the angle, the circle, the point
  l1: A('hF', [-6, 102, -.14, .08, -44, 22, -30, -46, 20, 0, -28, 0], [18, 99, .16, -.06, 81, 14, -34, -45, 48, 0, -38, 0], [14, 100, .1, 0, 72, -22, -32, -46, 44, 0, -34, 0]),
  l2: A('hB', [8, 98, .2, .1, 30, -40, -10, -60, 40, 0, -30, 0], [28, 104, -.06, -.12, 20, -58, 62, 54, 24, 0, -52, 10], [26, 104, -.1, -.1, 18, -60, 30, 72, 24, 0, -46, 6]),
  l3: A('fF', [6, 106, .1, 0, 40, 10, -30, -46, 44, 84, -6, 0], [12, 102, -.42, .28, 46, 16, -34, -44, 112, 104, -8, 0], [10, 104, -.2, .15, 40, 6, -32, -46, 70, 52, -10, 0]),
  l4: A('fB', [8, 104, .12, .1, 44, 30, -40, 30, 20, 0, -34, 30, 0, .4], [10, 106, -.34, .16, -52, 24, 50, 20, 8, 0, 104, 118, 0, 1], [12, 103, -.05, .06, -48, -10, 46, -10, 14, 0, 50, 34, 0, 1]),
  l5: A('hF', [[-14, 96, -.24, .14, 14, -14, 8, -18, 26, 0, -40, 0], [-16, 94, -.26, .14, 10, -10, 4, -14, 26, 0, -42, 0]], [36, 90, .38, -.12, 82, 6, 80, -4, 78, 0, -62, 0], [32, 92, .3, -.06, 74, 12, 70, 0, 74, 0, -58, 0]),
  lh: A('fB', [4, 96, .16, .1, 34, -10, -32, -44, 26, 0, -40, 14], [18, 82, -.24, .2, 48, 4, -36, -40, 22, 0, 112, 8], [16, 90, 0, .1, 44, -4, -34, -44, 22, 0, 64, 6]),
  h: A('fF', [[-8, 104, -.4, .14, 46, 14, -30, -44, 40, 176, -16, 0], [-6, 106, -.5, .2, 46, 14, -30, -44, 34, 192, -14, 4]], [22, 90, .34, -.1, -38, 14, -44, -36, 112, 58, -40, 0], [24, 90, .3, 0, -30, -20, -40, -40, 84, 4, -46, 0]),
  h2: A(['hB', 'hF'], [10, 100, -.08, 0, 40, 30, -50, 30, 40, 0, -34, 0, 0, .25], [[24, 98, .1, -.04, -60, 20, 81, 16, 54, 0, -42, 0, 0, 1], [38, 88, .36, -.12, 82, 2, -40, -40, 82, 0, -62, 0, 0, 1]], [32, 92, .22, 0, 70, -14, -36, -44, 70, 0, -54, 0, 0, 1]),
  dh: A('hF', [-4, 78, .5, .2, 10, -62, -34, -44, 34, 0, -40, 0], [8, 112, -.2, -.3, 44, 70, -34, -42, 20, 0, -28, 12], [4, 110, -.12, -.2, 52, 58, -32, -44, 20, 0, -26, 6]),
  da: A('hF', [-8, 98, .2, 0, -20, -20, -34, -44, 30, 0, -44, 6], [36, 88, .72, -.4, 80, 16, -50, -26, 46, 6, -90, 16], [28, 94, .4, -.1, 64, -6, -40, -40, 44, 0, -58, 0]),
  a1: A('hF', [-4, 104, -.16, .06, -36, 30, -32, -44, 20, 26, -26, 40], [12, 102, .3, -.06, 80, 0, -40, -40, 14, 20, -48, 44], [10, 102, .24, 0, 60, -30, -38, -42, 14, 22, -42, 40]),
  a2: A('fF', [0, 108, .2, .1, 34, -20, -30, -46, 24, 40, -20, 30], [6, 110, -.6, .3, 50, 10, -34, -40, 84, 158, -14, 30], [6, 108, -.3, .2, 44, 0, -32, -44, 70, 100, -18, 34]),
  a3: A('fB', [2, 106, .1, .06, 40, 24, -40, 24, 20, 30, -30, 50, 0, .45], [8, 106, -.2, .14, -54, 20, 50, 20, 4, 30, 110, 92, 0, 1], [8, 104, 0, .06, -44, 0, 44, 0, 14, 30, 60, 50, 0, 1]),
  ah: A('fF', [-4, 114, -.5, .16, 44, 30, -32, -40, 30, 188, -14, 40], [12, 104, .46, -.04, -40, 40, -46, -20, 92, 24, -34, 60], [10, 104, .36, .04, -34, 14, -42, -30, 66, 10, -32, 50]),
  s1: A('hF', [-6, 101, -.1, .08, 18, -4, -30, -46, 24, 0, -30, 0], [12, 99, .1, -.04, 78, 32, -34, -44, 40, 0, -34, 0], [8, 101, .04, 0, 66, 40, -32, -46, 32, 0, -30, 0]),
  s2: A('hF', [2, 98, .2, .06, 60, -40, -32, -44, 34, 0, -38, 0], [0, 104, -.04, .1, 30, -50, -28, -46, 16, 0, -20, 0], [0, 103, -.02, .06, 34, -46, -26, -46, 18, 0, -20, 0]),
  ult: A('hF', [[-4, 103, -.06, .04, 34, 66, -30, -46, 20, 0, -24, 0], [-2, 104, -.08, .02, 30, 74, -30, -46, 18, 0, -22, 0]], [2, 104, -.02, -.02, 60, 44, -30, -46, 20, 0, -24, 0], [4, 101, .06, 0, 58, 6, -30, -46, 26, 0, -28, 0])
};
settle(MOVES.target, 's2');
LOCO.target = loco({
  idle: [0, 104, .01, -.03, 24, -56, -25, -45, 17, 0, -19, 0], guard: [-6, 101, -.08, .1, 58, 30, -26, -45, 22, 0, -36, 0], pre: [0, 84, .24, .04, 30, -50, -30, -44, 28, 0, -30, 0], up: [0, 107, -.04, -.06, 30, -48, -30, -44, 18, 34, -20, 8], fall: [0, 105, .02, .1, 48, 4, -34, -40, 18, 14, -24, 30], land: [0, 80, .24, .06, 40, -40, -32, -42, 32, 0, -34, 0],
  dash: [14, 97, .42, -.28, -10, -56, -44, -38, 46, 4, -62, 18], back: [-6, 100, -.18, .14, 44, -20, -28, -44, 40, 10, -28, 8], run: [9, 98, .34, -.18, -4, -62, -38, -42, 0, 0, 0, 0], rise: [0, 66, .2, -.04, 34, -44, -34, -42, 44, 0, -34, 4],
  win: [[0, 104, -.03, .06, 54, 2, -26, -45, 16, 0, -18, 0], [0, 105, -.01, .1, 54, 8, -26, -45, 16, 0, -18, 0]], fid: [[0, 104, 0, .2, 44, -2, -25, -45, 17, 0, -19, 0], [0, 105, -.05, -.16, 26, -54, 22, -60, 15, 0, -17, 0]]
});
FINISH.target = [['l1', 1, 'blink', 0, [14, 0]], ['l2', -1, 'blink', 0, [10, 30]], ['l3', 1, 'blink', 0, [10, 50]], ['l4', -1, 'blink', 0, [10, 90]], ['a2', 1, 'blink', -60, [6, 120]], ['a3', -1, 'blink', -80, [6, 60]], ['l5', 1, 'blink', 0, null]].map((b, i) => ({ t: i * 9 + (i > 5 ? 14 : 0), s: i > 5 ? 11 : 5, b }));
ENTER.target = scene(98, [[0, [0, 104, .02, 0, 22, -58, -25, -45, 16, 0, -16, 0]], [58, [0, 104, .02, 0, 22, -58, -25, -45, 16, 0, -16, 0]], [66, [0, 104, .02, .16, 30, -30, -25, -45, 17, 0, -18, 0]], [74, [0, 105, -.06, -.06, 54, 34, -25, -45, 17, 0, -18, 0], 1], [88, [0, 105, -.05, -.04, 52, 38, -25, -45, 17, 0, -18, 0]], [98, null]],
  { hide: 15, path: [[0, -170, 0], [15, -170, 0], [58, 0, 0, 'line']], cues: [[1, 'seam'], [15, 'part'], [28, 'tread'], [42, 'tread'], [56, 'tread'], [74, 'seven']] });
WIN.target = scene(62, [[0, null], [12, [0, 104, .02, .12, 26, -54, -25, -45, 16, 0, -18, 0]], [30, [0, 104, .02, .14, 44, -20, -25, -45, 16, 0, -18, 0]], [40, [0, 104, -.03, .06, 70, -14, -26, -45, 16, 0, -18, 0]], [62, [0, 104, -.03, .06, 70, -14, -26, -45, 16, 0, -18, 0]]], { cues: [[38, 'orrery']], loop: [[0, 104, -.03, .06, 70, -14, -26, -45, 16, 0, -18, 0], [0, 105, -.01, .12, 70, -7, -26, -45, 16, 0, -18, 0]] });
CINE.target = scene(84, [[0, null], [12, [0, 103, .04, .2, 22, -58, -25, -45, 16, 0, -18, 0]], [24, [0, 104, .02, .16, 26, -40, -26, -45, 16, 0, -18, 0]], [34, [0, 105, -.06, -.04, 34, 72, -28, -45, 17, 0, -20, 0]], [66, [0, 106, -.08, -.08, 30, 76, -28, -45, 17, 0, -20, 0]], [72, [2, 103, .04, -.02, 62, 26, -28, -45, 22, 0, -24, 0], 1], [84, [2, 103, .05, 0, 60, 24, -28, -45, 22, 0, -24, 0]]], { cues: [[10, 'hush'], ...[0, 1, 2, 3, 4, 5].map(i => [28 + i * 6, 'glyph']), [72, 'gather']] });
CHARS.target = {
  name: 'Target', role: 'The Seventh Signature', blurb: 'Leaves a point in the air. Everything he does afterwards is answered from it.', color: '#f1c56a', light: '#fff2cf', deep: '#150b2e', element: 'convergence', fam: 'convergence', music: 'convergence', guest: 1, says: 'target', notes: { s1: 'Leaves a point in the air. For four seconds it answers his next three hits from the other side.', s2: 'Takes away the distance between two places. Whoever is standing in it goes with it.', ult: 'Six pillars, rung in the order of the bell. The seventh stroke is his.' }, stern: 1,
  skins: [['#f1c56a', '#fff2cf'], ['#9d74ff', '#e6d8ff'], ['#dfe6fb', '#ffffff'], ['#f2d59a', '#fffdf2']], tints: [['#9a68ff', '#e3d2ff'], ['#f1c56a', '#fff2cf'], ['#62d9ff', '#dcf8ff'], ['#ffe9b8', '#ffffff']],
  scale: 1.03, thick: .92, hp: 117, pow: 1.23, walk: 5, jump: 21.2, dash: 18.5, airJumps: 1, bars: { power: 3, speed: 4, reach: 3, control: 5 }, rim: .74, fidget: 1.1, trail: 'proof', long: 92, headK: .97,
  shots: [[0, 1.3, 0, 40, -20], [24, 1.2, 0, 30, -30], [66, 1.12, -.01, 40, -40], [74, 1.5, .014, 40, -14], [84, 1.36, .004, 70, -10]],
  moves: {
    l1: L(5, 3.6, { n: { l: 'l2', h: 'h' } }), l2: L(7, 4, { n: { l: 'l3', h: 'lh' }, rx: 'lift', stun: 24, kb: [5, 0] }), l3: L(8, 4.4, { n: { l: 'l4', h: 'lh' }, rx: 'gut', stun: 25, r: 14 }), l4: L(10, 4.8, { n: { l: 'l5', h: 'h2' }, rx: 'spin', stun: 28, r: 15 }), l5: L(11, 7.4, { r: 20, ...AWAY, cx: 7 }),
    lh: L(9, 4.6, { n: { l: 'l4', h: 'h2' }, rx: 'low', stun: 32, r: 15, kb: [3, 0] }), h: H(12, 9.4, { n: { h: 'h2' }, rx: 'gut', stun: 30 }), h2: H(12, 4.8, { hits: [12, 20], kb: [3, 0], n: {}, last: AWAY, r: 24 }), dh: LAUNCH(9, 7), da: L(8, 6, { r: 16, n: { l: 'l2', h: 'h' }, step: 135, rx: 'gut', stun: 26 }),
    a1: AIR(5, 3.6, { n: { l: 'a2', h: 'ah' } }), a2: AIR(7, 4.2, { n: { l: 'a3', h: 'ah' }, rx: 'lift' }), a3: AIR(7, 4.2, { n: { h: 'ah' }, rx: 'spin' }), ah: SPIKE(10, 8.6),
    // a point that listens: for four seconds, whatever he lands near it is answered from the other side, three times
    s1: S('Reality Resonance', 13, 3, 18, { cd: 300, on: [[13, (f, m) => {
      const old = own(m, f, 'node'); if (old) { old.gone = 1; old.life = old.age + 1; } const z = field(f, m, { form: 'node', x: clamp(f.x + f.dir * 175, -WALL + 20, WALL - 20), y: -118, life: f.c.endless ? 1200 : 250, left: f.c.endless ? 99 : 3, due: 0, seen: 0, lit: 0, key: 's1', run(z, m, e) {
        const o = z.owner; if (z.lit > 0) z.lit--; if (z.age === 1) { if (Math.abs(e.x - z.x) < 104 && -e.y < 210) pulse(z, m, e, { key: 's1', dmg: 5, stun: 30, kb: [2.5, 0] }, o.x); }
        else if (z.due > 0) { if (--z.due === 0 && !z.gone) { const r = pulse(z, m, e, { dmg: 4.2, stun: 26, kb: e.state === 'launched' ? [2, -6] : [4, 0], rx: 'head' }, z.x); if (r) { z.lit = 16; z.at = [e.x, e.y - 104]; m.emit('art', 'echo', z); if (--z.left < 1) { z.gone = 1; z.life = z.age + 18; } } } }
        else if (z.left && o.combo > z.seen && Math.abs(e.x - z.x) < 330) z.due = 9; z.seen = o.combo;
      } }); z.gone = 0; }]] }),
    // he does not cross the distance, he removes it. With a point in the air the line runs to it, wherever it hangs
    s2: S('Shortest Path', 15, 5, 19, { cost: 100, inv: [8, 17], on: [
      [9, (f, m) => { const n = own(m, f, 'node'); let x = clamp(n ? n.x : f.x + f.dir * 340, -WALL + 24, WALL - 24); if (Math.abs(x - f.x) < 150) x = clamp(f.x + (Math.sign(x - f.x) || f.dir) * 260, -WALL + 24, WALL - 24); field(f, m, { form: 'path', x, a: f.x, b: x, y: -104, life: 40, shut: 15, key: 's2', run(z, m, e) { if (z.age !== z.shut) return; const lo = Math.min(z.a, z.b) - 34, hi = Math.max(z.a, z.b) + 34; m.quake(4); if (e.x > lo && e.x < hi && -e.y < 200) pulse(z, m, e, { key: 's2', dmg: 10.6, stun: 38, kb: [1.4, -16.5], rx: 'lift', stop: 9 }, e.x - Math.sign(z.b - z.a)); } }); m.vanish(f, 7); }],
      [15, (f, m) => { const z = own(m, f, 'path'); if (!z) return; const e = m.foe(f); f.place(z.b, 0, Math.sign(e.x - z.b) || -f.dir); f.hidden = 0; f.exit = 8; m.emit('vanish', f.x, f.y, f); }]] }),
    // six pillars of light, one for each Current, rung in the order of the bell. The seventh stroke is his
    ult: S('The Seventh Convergence', 20, 88, 22, { cost: 300, ult: 1, armor: 3, on: [[20, (f, m) => field(f, m, { form: 'seventh', x: clamp(m.foe(f).x, -640, 640), y: 0, life: 122, key: 'ult', lit: 0, run(z, m, e) {
      const i = z.age / 9 - 1, d = z.x - e.x, near = Math.abs(d) < 250 && -e.y < 330; if (i >= 0 && i < 6 && i % 1 === 0) { z.lit = i + 1; m.emit('art', 'pylon', z, i); if (near) pulse(z, m, e, { key: 'ult', ultShot: 1, dmg: 5.2, stun: 30, kb: [1.5, -2.5], rx: i % 2 ? 'gut' : 'head' }, z.x + (i % 2 ? 1 : -1) * 200); }
      if (near && z.lit && z.age < 84 && (e.state === 'hurt' || e.state === 'launched')) { e.x += d * .09; if (e.state === 'launched') { e.vy = Math.min(e.vy, 1.4); if (e.y > -46) e.vy -= 1.1; } }
      if (z.age === 84) { m.emit('art', 'seventh', z); m.quake(24); if (Math.abs(d) < 190 && -e.y < 360) pulse(z, m, e, { key: 'ult', ultShot: 1, dmg: 21, stun: 40, kb: [12, -17], wall: 1, rx: 'shove', stop: 14 }, z.owner.x); }
    } })]] }), fin: FIN('Harmonic Proof')
  },
  ai: { want: [210, 350], strike: 170, aggro: .9, air: .12, cross: .08, back: .2, run: .4, zone: .3, open: { l1: 4, h: 2, dh: 1.1, da: 3, jump: 1.6, s1: 4, s2: 1 }, s1: [110, 330], s2: [120, 330], ult: [60, 560] }
};
attach('target');
/** Before he agreed to sign anything: the same man without his limits. Sandbox only, so nobody has to fight him by accident. */
for (const T of [MOVES, LOCO, FINISH, ENTER, WIN, CINE]) T.unbound = T.target;
CHARS.unbound = Object.assign(Object.create(CHARS.target), { name: 'Unsigned', role: 'Target, without his limits', blurb: 'The Creator Edition. His point never runs out, and distance costs him nothing.', kind: 'sandbox', endless: 1, hp: 170, pow: 1.5, egain: 2.4, regen: 1.4, bars: { power: 5, speed: 5, reach: 5, control: 5 }, moves: { ...CHARS.target.moves, s1: { ...CHARS.target.moves.s1, cd: 70 }, s2: { ...CHARS.target.moves.s2, cost: 0, cd: 45 } } });
attach('unbound');
const C = (name, lv, route, tip) => ({ name, lv, route: route.split(' '), tip });
COMBOS.target = [
  C('First Principles', 0, 'l1 l2 l3 l4 l5', 'Line, upright, angle, circle, point.'),
  C('Compass Rose', 0, 'l1 h h2', 'The heel comes down like a pair of compasses.'),
  C('Common Ground', 0, 'l1 l2 lh l4 l5', 'Heavy after two hits takes their feet, politely.'),
  C('Ascending Proof', 1, 'dh up a1 a2 a3 ah', 'Launch, follow, and come back down with the answer.'),
  C('Second Opinion', 1, 'l1 l2 l3 s1', 'Leave a point behind them. It answers your next three hits.'),
  C('Shortest Path', 1, 'l1 l2 lh s2', 'One energy bar removes the distance, and them with it.'),
  C('Harmonic Proof', 2, 'l1 l2 lh l4 fin', 'Three hits or more, then Ultimate with one bar.')
];
COMBOS.unbound = COMBOS.target;

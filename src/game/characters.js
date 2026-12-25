// The roster. Each fighter is a move graph: n = where a string can go next on light (l) or heavy (h).
// Reach is not written here. It is read from the strike poses in choreo.js, so what you see is what hits.
import { MOVES, reach } from './choreo.js';
export const mv = (kind, s, dmg, o = {}) => ({ kind, s, a: 3, r: 12, dmg, stun: 21, kb: [6.5, 0], rx: 'head', step: 80, hits: [s], ...o });
export const L = (s, dmg, o) => mv('light', s, dmg, o);
export const H = (s, dmg, o) => mv('heavy', s, dmg, { a: 4, r: 19, stun: 27, kb: [9, 0], step: 110, sta: 8, cx: 6, rx: 'spin', ...o });
export const LAUNCH = (s, dmg, o) => mv('launch', s, dmg, { a: 4, r: 24, stun: 30, kb: [2.4, -19.5], rx: 'lift', step: 90, sta: 8, cx: 5, ...o });
export const AIR = (s, dmg, o) => mv('air', s, dmg, { r: 11, kb: [2.6, -6.4], step: 70, cx: 3, ...o });
export const SPIKE = (s, dmg, o) => mv('air', s, dmg, { a: 9, r: 14, stun: 26, kb: [5, 15], step: 90, bounce: 1, rx: 'gut', ...o });
export const S = (name, s, a, r, o) => ({ kind: 'special', name, s, a, r, stun: 26, kb: [6, 0], rx: 'head', step: 60, hits: [s], ...o });
export const FIN = (name, o = {}) => ({ kind: 'cine', name, s: 4, a: 3, r: 22, cost: 100, fin: 1, hits: [4], dmg: 0, step: 0, ...o });
export const AWAY = { kb: [15, -9], wall: 1, stun: 34 };

export const CHARS = {
  phantom: {
    name: 'Phantom', role: 'Speed', blurb: 'Double jump, long dash, gets behind you before you blink.', color: '#2f9bff', light: '#bfe6ff', deep: '#0a1f4a', element: 'wind',
    skins: [['#2f9bff', '#bfe6ff'], ['#2ff0c0', '#d2fff2'], ['#e8ecf6', '#ffffff']],
    scale: 1, thick: .94, hp: 111, pow: 1.07, walk: 5.8, jump: 21.5, dash: 20, airJumps: 1, bars: { power: 2, speed: 5, reach: 3, control: 4 },
    moves: {
      l1: L(4, 3.2, { n: { l: 'l2', h: 'h' } }), l2: L(5, 3.5, { n: { l: 'l3', h: 'lh' } }), l3: L(8, 4.4, { n: { l: 'l4', h: 'h' }, rx: 'spin', stun: 24, r: 14 }), l4: L(7, 2.6, { hits: [7, 13], n: { l: 'l5', h: 'h2' }, rx: 'gut', stun: 25, r: 14, last: { rx: 'lift' } }), l5: L(13, 7, { hop: [3, -9], r: 18, ...AWAY, cx: 7 }),
      lh: L(10, 4.5, { vel: [[4, 13, 19]], pass: [3, 14], r: 13, n: { l: 'l3', h: 'h' }, rx: 'low', stun: 30, kb: [-2, 0], ghost: 1 }), h: H(10, 9, { n: { h: 'h2' } }), h2: H(11, 4.6, { kb: [4, 0], hits: [11, 18], hop: [4, -7], n: {}, last: AWAY, r: 22 }), dh: LAUNCH(8, 6.5), da: L(6, 5.5, { r: 15, n: { l: 'l2', h: 'h' }, rx: 'gut', step: 120, stun: 25 }),
      a1: AIR(5, 3.2, { n: { l: 'a2', h: 'ah' } }), a2: AIR(6, 3.8, { n: { l: 'a3', h: 'ah' } }), a3: AIR(5, 2.6, { hits: [5, 11], n: { h: 'ah' } }), ah: SPIKE(8, 8),
      s1: S('Phase Strike', 11, 9, 16, { cd: 210, dmg: 9, rx: 'spin', kb: [5, -9], vel: [[10, 20, 27]], pass: [9, 21], ghost: 1 }),
      s2: S('Rising Gale', 7, 13, 26, { cost: 100, dmg: 4.4, hits: [7, 11, 15], stun: 34, kb: [3, -13], rx: 'lift', last: { kb: [5, -18] }, box: [[-30, 128, 20, 290]], vel: [[6, 14, 6]], hop: [6, -16], inv: [1, 11], ghost: 1 }),
      ult: S('Velocity Break', 14, 12, 26, { cost: 300, ult: 1, dmg: 4, stun: 40, kb: [0, 0], vel: [[12, 25, 30]], ghost: 1, lock: 1 }), fin: FIN('Afterimage Waltz')
    }, ai: { want: [230, 380], strike: 150, aggro: .8, air: .2, cross: .3, back: .3, run: .5, zone: .1, open: { l1: 4, h: 2, dh: 1, da: 4, jump: 3, s1: 3, s2: .4 }, s1: [160, 420], s2: [0, 130], ult: [60, 330] }
  },
  titan: {
    name: 'Titan', role: 'Power', blurb: 'Slow, armoured and enormous. One clean hit changes the round.', color: '#ff7a1f', light: '#ffd9a8', deep: '#4a1a04', element: 'earth',
    skins: [['#ff7a1f', '#ffd9a8'], ['#7ddc3c', '#e6ffc8'], ['#d6b36a', '#fff3cf']],
    scale: 1.12, thick: 1.42, hp: 120, pow: .84, walk: 4, jump: 19.5, dash: 15.5, airJumps: 0, bars: { power: 5, speed: 2, reach: 4, control: 2 },
    moves: {
      l1: L(8, 5, { r: 13, n: { l: 'l2', h: 'lh' }, stun: 25, kb: [8, 0] }), l2: L(9, 5.8, { r: 14, n: { l: 'l3', h: 'h2' }, rx: 'gut', stun: 27, kb: [8, 0], step: 100 }), l3: L(12, 8, { r: 20, ...AWAY, kb: [12, -14], cx: 7 }),
      lh: L(12, 6, { r: 16, n: { l: 'l3', h: 'h3' }, rx: 'low', stun: 36, kb: [5, 0], quake: 9 }), h: H(16, 12, { r: 22, n: { h: 'h2' }, armor: 1, rx: 'gut', stun: 34, kb: [7, 0], quake: 7 }), h2: H(13, 9, { r: 20, n: { h: 'h3' }, stun: 34, kb: [9, 0] }), h3: H(15, 12, { r: 26, ...AWAY, kb: [18, -8], quake: 12, cx: 8 }), dh: LAUNCH(12, 9, { r: 26 }), da: L(10, 9, { r: 19, n: { l: 'l2', h: 'h2' }, armor: 1, step: 130, stun: 30, kb: [10, 0], rx: 'spin' }),
      a1: AIR(7, 5, { n: { l: 'a2', h: 'ah' }, rx: 'gut' }), a2: AIR(8, 5.5, { n: { h: 'ah' }, rx: 'gut' }), ah: SPIKE(11, 11, { kb: [4, 19], quake: 6 }),
      s1: S('Ground Breaker', 20, 5, 24, { cd: 270, dmg: 9, stun: 30, kb: [4, -13], rx: 'low', free: 1, on: [[20, (f, m) => { m.quake(9); m.shoot(f, { kind: 'quake', x: 90, y: 0, vx: 11, r: 38, life: 44, dmg: 8.5, stun: 28, kb: [4, -14], rx: 'low', ground: 1 }); }]] }),
      s2: S('Iron Charge', 14, 20, 22, { cost: 100, dmg: 14, stun: 32, kb: [17, -10], wall: 1, rx: 'gut', vel: [[12, 33, 16]], armor: 3 }),
      ult: S('Worldbreaker', 30, 6, 40, { cost: 300, ult: 1, dmg: 16, stun: 40, kb: [6, -20], rx: 'low', box: [[-150, 190, 0, 160]], hop: [3, -18], vel: [[4, 28, 8]], armor: 9, on: [[30, (f, m) => { m.quake(26); for (const d of [1, -1]) for (let i = 1; i < 7; i++) m.pillar(f, { kind: 'rock', x: f.x + d * i * 105, delay: i * 5, r: 56, h: 170, dmg: 9, stun: 34, kb: [3, -17], rx: 'lift', group: 'cat' + d }); }]] }), fin: FIN('Landslide', { quake: 18 })
    }, ai: { want: [200, 340], strike: 175, aggro: .62, air: .08, cross: .05, back: .15, run: .55, zone: .3, open: { l1: 3, h: 3, dh: 1.4, da: 3, jump: 1, s1: 3, s2: 1.6 }, s1: [220, 560], s2: [170, 400], ult: [0, 420] }
  },
  shadow: {
    name: 'Shadow', role: 'Trickster', blurb: 'Hovers, vanishes, and attacks from under your feet.', color: '#a24bff', light: '#ecd2ff', deep: '#22083f', element: 'dark',
    skins: [['#a24bff', '#ecd2ff'], ['#ff4fae', '#ffd6ec'], ['#6d7cff', '#dbe0ff']],
    scale: 1.02, thick: .92, hp: 110, pow: 1.2, walk: 4.9, jump: 21, dash: 18, airJumps: 0, hover: 1, bars: { power: 3, speed: 4, reach: 3, control: 5 },
    moves: {
      l1: L(5, 3.8, { n: { l: 'l2', h: 'h' }, r: 11, rx: 'lift', kb: [6, 0] }), l2: L(8, 4.2, { n: { l: 'l3', h: 'lh' }, rx: 'spin', stun: 25 }), l3: L(9, 4.8, { n: { l: 'l4' }, hop: [2, -7], on: [[1, (f, m) => m.vanish(f, 5)]], rx: 'head', stun: 27, r: 15 }), l4: L(9, 7.5, { r: 20, ...AWAY, cx: 7 }),
      lh: L(14, 5, { on: [[2, (f, m) => m.vanish(f, 7)], [8, (f, m) => m.behind(f)]], n: { l: 'l3', h: 'h2' }, rx: 'lift', stun: 30, r: 15, kb: [4, 0], free: 1 }), h: H(11, 9.5, { n: { h: 'h2' }, rx: 'gut' }), h2: H(12, 3.6, { kb: [3, 0], hits: [12, 18, 24], n: {}, last: AWAY, r: 24 }), dh: LAUNCH(9, 7), da: L(8, 6, { r: 16, n: { l: 'l2', h: 'h' }, step: 130, rx: 'gut', stun: 26 }),
      a1: AIR(5, 3.7, { n: { l: 'a2', h: 'ah' } }), a2: AIR(9, 4.6, { n: { h: 'ah' }, rx: 'spin' }), ah: SPIKE(10, 8.5, { vel: [[9, 26, 3, 19]], aim: 1, a: 12 }),
      s1: S('Umbral Step', 16, 5, 17, { cd: 240, dmg: 9, rx: 'spin', kb: [9, 0], stun: 28, inv: [3, 11], free: 1, on: [[3, (f, m) => m.vanish(f)], [10, (f, m) => m.behind(f)]] }),
      s2: S('Grasping Dark', 12, 4, 20, { cost: 100, on: [[12, (f, m) => m.pillar(f, { kind: 'hands', x: m.foe(f).x, delay: 16, r: 62, h: 190, dmg: 11, stun: 46, kb: [0, -15], rx: 'lift' })]] }),
      ult: S('Eclipse Dimension', 16, 40, 24, { cost: 300, ult: 1, on: [[16, (f, m) => m.eclipse(f)]] }), fin: FIN('Mirror Court')
    }, ai: { want: [250, 430], strike: 155, aggro: .72, air: .12, cross: .2, back: .35, run: .3, zone: .3, open: { l1: 4, h: 2, dh: 1, da: 3, jump: 1.6, s1: 4, s2: 1.2 }, s1: [170, 520], s2: [180, 520], ult: [80, 560] }
  },
  voltage: {
    name: 'Voltage', role: 'Pressure', blurb: 'Fast bolts and an overcharge that makes every hit spark.', color: '#ffd21f', light: '#fffbd0', deep: '#3d2c00', element: 'volt',
    skins: [['#ffd21f', '#fffbd0'], ['#35f0ff', '#e0fdff'], ['#b8ff3c', '#f3ffd6']],
    scale: .97, thick: .98, hp: 115, pow: 1.2, walk: 5.3, jump: 21.5, dash: 18.5, airJumps: 0, bars: { power: 3, speed: 4, reach: 4, control: 3 },
    moves: {
      l1: L(3, 2.8, { n: { l: 'l2', h: 'h' }, r: 9 }), l2: L(5, 2.2, { hits: [5, 9], n: { l: 'l3', h: 'lh' }, r: 11 }), l3: L(7, 4, { n: { l: 'l4', h: 'dh' }, rx: 'gut', stun: 32, kb: [5, 0] }), l4: L(4, 1.7, { hits: [4, 8, 12, 16, 23], n: {}, step: 150, last: { dmg: 5, ...AWAY }, r: 19, cx: 7 }),
      lh: L(11, 5.2, { step: 150, n: { l: 'l3', h: 'h2' }, rx: 'gut', stun: 32, kb: [6, 0], r: 16 }), h: H(12, 9, { hop: [3, -8], step: 170, n: { h: 'h2' } }), h2: H(9, 9, { r: 20, n: {}, ...AWAY }), dh: LAUNCH(8, 6.5), da: L(7, 5.5, { hop: [2, -6], step: 140, n: { l: 'l2', h: 'h2' }, rx: 'gut', stun: 26, r: 14 }),
      a1: AIR(4, 3, { n: { l: 'a2', h: 'ah' }, rx: 'gut' }), a2: AIR(5, 2, { hits: [5, 9, 13], n: { h: 'ah' } }), ah: SPIKE(10, 8, { vel: [[7, 9, 3, -4], [10, 30, 1, 20]], aim: 1, a: 14 }),
      s1: S('Arc Bolt', 13, 3, 19, { cd: 170, on: [[13, (f, m) => m.shoot(f, { kind: 'bolt', x: 100, y: -126, vx: 17, r: 20, life: 60, dmg: 7.5, stun: 24, kb: [7, 0], rx: 'gut' })]] }),
      s2: S('Overcharge', 12, 4, 12, { cost: 100, dmg: 6, stun: 30, kb: [11, -8], rx: 'shove', free: 1, box: [[-120, 130, 0, 220]], on: [[12, (f, m) => { f.buff = 360; m.emit('ring', f.x, f.y - 100, f, 1.4); }]] }),
      ult: S('Thunder Ascension', 18, 36, 24, { cost: 300, ult: 1, on: [[16, (f, m) => { for (let i = 0; i < 6; i++) m.pillar(f, { kind: 'thunder', x: f.x + f.dir * (100 + i * 125), delay: 4 + i * 8, r: 74, h: 600, dmg: 11, stun: 38, kb: [8.5, -11], rx: 'spin', group: 'tf' + (i % 3) }); }]] }), fin: FIN('Overload')
    }, ai: { want: [220, 400], strike: 150, aggro: .82, air: .1, cross: .12, back: .35, run: .5, zone: .35, open: { l1: 5, h: 3, dh: 1, da: 4, jump: 1.6, s1: 3, s2: 1 }, s1: [250, 640], s2: [60, 420], ult: [60, 600] }
  },
  frost: {
    name: 'Frost', role: 'Control', blurb: 'Owns the space in front. Chilled rivals move at half pace.', color: '#5fdcff', light: '#f2fdff', deep: '#0b3350', element: 'ice',
    skins: [['#5fdcff', '#f2fdff'], ['#9dffb0', '#f0fff3'], ['#c9b6ff', '#f7f3ff']],
    scale: 1.01, thick: .92, hp: 109, pow: 1.04, walk: 4.8, jump: 21, dash: 17.5, airJumps: 0, bars: { power: 3, speed: 3, reach: 5, control: 4 },
    moves: {
      l1: L(6, 3.8, { n: { l: 'l2', h: 'h' }, rx: 'spin' }), l2: L(9, 4.2, { n: { l: 'l3', h: 'lh' }, stun: 25, r: 14 }), l3: L(9, 6.5, { n: { h: 'h2' }, rx: 'lift', kb: [11, 0], stun: 28, r: 17 }), lh: L(11, 5, { step: 130, n: { l: 'l3', h: 'dh' }, rx: 'low', stun: 32, kb: [4, 0], r: 16, slide: 1 }),
      h: H(13, 9, { n: { h: 'h2' }, rx: 'gut', blade: 1, step: 60 }), h2: H(12, 5, { kb: [4, 0], hits: [12, 21], n: {}, last: AWAY, blade: 1, r: 24, step: 80 }), dh: LAUNCH(10, 7), da: L(7, 5.5, { step: 150, n: { l: 'l2', h: 'h' }, rx: 'low', stun: 27, r: 17, slide: 1 }),
      a1: AIR(7, 3.8, { n: { l: 'a2', h: 'ah' }, rx: 'spin' }), a2: AIR(8, 4.8, { n: { h: 'ah' } }), ah: SPIKE(10, 8.5, { blade: 1 }),
      s1: S('Shard Volley', 14, 10, 18, { cd: 230, on: [0, 1, 2].map(i => [14 + i * 5, (f, m) => m.shoot(f, { kind: 'shard', x: 100, y: -150 + i * 34, vx: 14, r: 16, life: 58, dmg: 3.7, stun: 21, kb: [4.5, 0], rx: i % 2 ? 'gut' : 'head', chill: 60 })]) }),
      s2: S('Glacier Rise', 13, 6, 22, { cost: 100, on: [[13, (f, m) => { for (let i = 0; i < 3; i++) m.pillar(f, { kind: 'ice', x: f.x + f.dir * (110 + i * 84), delay: i * 5, r: 48, h: 150 + i * 26, dmg: 11, stun: 34, kb: [6, -15], rx: 'lift', chill: 150, group: 'gl' }); }]] }),
      ult: S('Absolute Zero', 20, 6, 34, { cost: 300, ult: 1, on: [[20, (f, m) => m.shoot(f, { kind: 'zero', x: 100, y: -110, vx: 12, r: 78, life: 78, dmg: 11, stun: 30, kb: [0, 0], freeze: 75, shatter: 16 })]] }), fin: FIN('Winter Garden')
    }, ai: { want: [300, 470], strike: 185, aggro: .62, air: .08, cross: .08, back: .5, run: .25, zone: .5, open: { l1: 3, h: 5, dh: 1, da: 3, jump: 1.2, s1: 4, s2: 1.6 }, s1: [240, 640], s2: [110, 310], ult: [120, 620] }
  },
  inferno: {
    name: 'Inferno', role: 'Aggression', blurb: 'Burns meter to stay on top of you. Never stops moving in.', color: '#ff3b30', light: '#ffd39a', deep: '#4a0606', element: 'fire',
    skins: [['#ff3b30', '#ffd39a'], ['#4d7dff', '#d6e4ff'], ['#ff58d8', '#ffe0f8']],
    scale: 1, thick: 1.02, hp: 110, pow: .95, walk: 5.2, jump: 21.5, dash: 18.5, airJumps: 0, bars: { power: 4, speed: 4, reach: 3, control: 3 },
    moves: {
      l1: L(6, 4, { n: { l: 'l2', h: 'h' }, rx: 'spin' }), l2: L(6, 4.2, { n: { l: 'l3', h: 'lh' }, rx: 'head', stun: 23 }), l3: L(8, 5, { n: { l: 'l4', h: 'h2' }, rx: 'gut', stun: 25, r: 14 }), l4: L(12, 3.8, { hits: [12, 17], hop: [3, -8], r: 20, last: AWAY, cx: 7 }),
      lh: L(9, 5, { n: { l: 'l3', h: 'h2' }, rx: 'low', stun: 31, r: 16, kb: [5, 0] }), h: H(12, 10, { n: { h: 'h2' }, rx: 'gut' }), h2: H(14, 9, { hop: [4, -10], n: { h: 'h3' }, rx: 'low', stun: 34, r: 20 }), h3: H(14, 10, { n: {}, r: 26, ...AWAY, kb: [9, -17], quake: 9, flare: 1 }), dh: LAUNCH(9, 7.5), da: L(8, 6.5, { step: 140, n: { l: 'l3', h: 'h2' }, rx: 'spin', stun: 27, r: 16 }),
      a1: AIR(5, 4, { n: { l: 'a2', h: 'ah' }, rx: 'spin' }), a2: AIR(8, 2.8, { hits: [8, 13], n: { h: 'ah' }, rx: 'gut' }), ah: SPIKE(9, 9.5, { flare: 1 }),
      s1: S('Ember Shot', 15, 3, 20, { cd: 210, on: [[15, (f, m) => m.shoot(f, { kind: 'fire', x: 100, y: -120, vx: 11.5, r: 30, life: 66, dmg: 8.5, stun: 27, kb: [6, -8], rx: 'gut' })]] }),
      s2: S('Flame Cyclone', 9, 4, 20, { cost: 100, dmg: 4, hits: [9, 16, 23, 31], stun: 24, kb: [5, 0], rx: 'spin', step: 170, last: { kb: [12, -13], wall: 1, stun: 32 } }),
      ult: S('Supernova', 34, 30, 34, { cost: 300, ult: 1, armor: 4, on: [[34, (f, m) => m.nova(f)]] }), fin: FIN('Wildfire Rush')
    }, ai: { want: [190, 330], strike: 155, aggro: .9, air: .14, cross: .12, back: .15, run: .7, zone: .2, open: { l1: 4, h: 3, dh: 1, da: 5, jump: 2.4, s1: 2, s2: 1.2 }, s1: [260, 580], s2: [60, 220], ult: [0, 230] }
  }
};
/** Attach animations and derive hit areas from the poses. Also used for fighters that are made later. */
export function attach(id) { for (const k in CHARS[id].moves) {
  const q = CHARS[id].moves[k], an = MOVES[id][k] || MOVES[id].l1; q.key = k; if (!q.box) q.auto = 1; q.anim = an; q.tips = q.hits.map((_, i) => reach(an, i));
  if (q.kind !== 'air' && q.kind !== 'cine' && q.dmg) q.tips.forEach(t => { t[0] = Math.max(t[0], 88); });
  if (q.kind !== 'cine' && q.dmg && !q.box) q.box = q.tips.map(([x, y]) => [-18, x + (q.kind === 'light' ? 14 : 22), q.kind === 'launch' ? 10 : Math.max(-10, y - (q.kind === 'air' ? 82 : 62)), y + (q.kind === 'air' ? 82 : 62)]);
} }
for (const id in CHARS) attach(id);
export const ROSTER = Object.keys(CHARS);
export const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

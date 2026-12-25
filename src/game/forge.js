// Turns a fighter file into somebody who can fight: the same tables the six are written in, filled from the file.
// A made fighter borrows one of six ways of moving, bends it a little, and brings its own numbers and powers.
import { CHARS, attach, mix } from './characters.js';
import { MOVES, LOCO, FINISH } from './choreo.js';
import { ENTER, WIN, CINE } from './scenes.js';
import { ENTRANCES, VICTORIES, OPENINGS } from './stagecraft.js';
import { COMBOS } from './combos.js';
import { ARTS, art } from './arts.js';
import { clean, PARTS } from './format.js';
const find = path => { const [who, key] = path.split('.'); return MOVES[who][key]; };
/** How each way of moving throws something. */
const CAST = { phantom: 'inferno.s1', titan: 'inferno.s1', shadow: 'frost.s1', voltage: 'voltage.s1', frost: 'frost.s1', inferno: 'inferno.s1' };
/** Base numbers per way of moving, so that a middling fighter of each kind is worth the same. Measured, not guessed: see docs/ABILITY_WORKSHOP.md. */
const BASE = { phantom: 1.21, titan: .885, shadow: 1.2, voltage: 1.19, frost: 1.06, inferno: 1.03 };
const TEMPER = { calm: [-.12, .1, .85], eager: [.16, -.12, 1.25], proud: [.08, -.1, .8], wary: [-.14, .2, 1], playful: [.05, .05, 1.5], cold: [-.06, .04, .6] };
const WORDS = { lightning: 'Static', fire: 'Ember', ice: 'Frostline', shadow: 'Dusk', cosmic: 'Orbit', crystal: 'Facet', light: 'Dawn', gravity: 'Ballast', wind: 'Gust', primordial: 'Monolith', ink: 'Inkstroke', bloom: 'Tendril' }, STEP = ['Opening', 'Crossing', 'Turn', 'Ascent', 'Thread', 'Burst', 'Signature'];
/** Bend a pose without touching what matters: strikes keep their reach, only the way in and out of them changes. */
const bend = (p, stance, poise) => { const q = new Float32Array(p), up = q[1] > 70 && Math.abs(q[12]) < .4; if (up) { q[1] = Math.max(60, q[1] + stance * 5); q[2] -= poise * .07; q[3] += poise * .03; } if (Math.abs(q[12]) < .4) { q[7] += poise * 7; q[5] += poise * 3; } return q; };
const idHash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return 'x' + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
for (const g of Object.keys(CAST)) FINISH['cuts.' + g] = FINISH.cuts.map(q => (MOVES[g][q.b[0]] ? q : { ...q, b: ['l3', ...q.b.slice(1)] })); // not everyone has a fourth light
const known = new Map(), KEEP = 160;
/** Register a fighter file and return the name the rest of the game knows it by. The same file always gives the same name. */
export function enlist(raw) {
  const d = clean(raw), id = idHash(JSON.stringify(d)); if (known.has(id)) { known.delete(id); known.set(id, 1); return id; }
  build(id, d); known.set(id, 1); if (known.size > KEEP) { const old = known.keys().next().value; known.delete(old); for (const T of [CHARS, MOVES, LOCO, FINISH, ENTER, WIN, CINE, COMBOS]) delete T[old]; } return id;
}
/** Make sure whoever this is can fight here and now. Anything that carries a file is introduced first. */
export const meet = p => { if (p?.spec) p.id = enlist(p.spec); return p; };
/** How a made fighter is handed to a match: the file goes along, so that a recording never depends on the library. */
export const entrant = (spec, o = {}) => { const d = clean(spec); return { id: enlist(d), skin: 0, spec: d, ...o }; };
export const isMade = id => !!CHARS[id]?.spec;
function build(id, d) {
  const G = d.style.gait, src = CHARS[G], s = d.stats, up = (k, per) => 1 + (s[k] - 5) * per, big = d.shape, M = {}, set = {}, st = d.shape.stance, po = d.shape.poise, cast = CAST[G];
  for (const k in src.moves) { const q = { ...src.moves[k] }; if (q.auto) delete q.box; delete q.tips; M[k] = q; const a = MOVES[G][k]; if (a) set[k] = { ...a, W: a.W.map(p => bend(p, st, po)), F: a.F.map(p => bend(p, st, po)) }; }
  for (const [k, n] of [['s1', 'n1'], ['s2', 'n2'], ['ult', 'n3']]) { const [q, a] = art(d.power[k], d.power.energy, d.power[n], find, cast); if (q.cd) q.cd = Math.round(q.cd * Math.max(.5, 1 - (s.recovery - 5) * .035)); if (q.blade) delete q.blade; M[k] = q; set[k] = a; }
  M.fin = { ...M.fin, name: `${WORDS[d.power.energy]} ${STEP[6]}` };
  MOVES[id] = set; LOCO[id] = {}; for (const k in LOCO[G]) { const v = LOCO[G][k], soft = k === 'idle' || k === 'win' || k === 'fid' || k === 'guard' ? 1.7 : 1; LOCO[id][k] = Array.isArray(v) ? v.map(p => bend(p, st * soft, po * soft)) : bend(v, st * soft, po * soft); }
  FINISH[id] = FINISH[G]; ENTER[id] = ENTRANCES[d.style.enter]; WIN[id] = VICTORIES[d.style.win]; CINE[id] = OPENINGS[d.style.cine];
  const T = TEMPER[d.style.temper], one = ARTS[d.power.s1], two = ARTS[d.power.s2], three = ARTS[d.power.ult], ai = src.ai, open = { ...ai.open, s1: one.reach[0] < 60 ? 1.6 : 3, s2: 1.2 }, L = c => mix(c, '#ffffff', .62), K = d.look;
  CHARS[id] = {
    name: d.name, role: d.title || partOf('gait', G), blurb: d.phrase || d.persona || partOf('gait', G), color: K.main, light: L(K.main), deep: mix(K.main, '#05060d', .78), element: { lightning: 'volt', fire: 'fire', ice: 'ice', shadow: 'dark' }[d.power.energy] || d.power.energy, fam: d.power.energy,
    skins: [[K.main, L(K.main)], [K.second, L(K.second)], ['#ccccdd', '#ffffff']], tints: [[K.energy, L(K.energy)], [K.energy, L(K.energy)], [K.main, L(K.main)]], accents: [K.second, K.main, K.energy],
    scale: big.height, thick: big.bulk, hp: Math.round(113 + (s.stamina - 5) * 2.4), pow: +(BASE[G] * up('power', .034)).toFixed(4), walk: +(4.95 + (s.speed - 5) * .2).toFixed(3), jump: +(20.8 + (s.agility - 5) * .28).toFixed(3), dash: +(18 + (s.speed - 5) * .5).toFixed(3), airJumps: s.agility >= 14 ? 2 : s.agility >= 8 ? 1 : 0, hover: src.hover,
    smax: 100 + (s.stamina - 5) * 6, emax: 300 + (s.energy >= 7 ? 100 : 0) + (s.energy >= 13 ? 100 : 0), egain: +up('energy', .055).toFixed(3), regen: +(.55 * up('recovery', .09)).toFixed(4), bars: { power: rate(s.power), speed: rate(s.speed), reach: rate(({ phantom: 5, titan: 7, shadow: 5, voltage: 7, frost: 9, inferno: 5 })[G]), control: rate((s.energy + s.recovery) / 2) },
    moves: M, ai: { ...ai, open, aggro: Math.max(.45, ai.aggro + T[0]), back: Math.max(.05, ai.back + T[1]), zone: one.reach[1] > 450 ? Math.max(ai.zone, .3) : ai.zone * .5, s1: one.reach, s2: two.reach, ult: three.reach }, fidget: T[2],
    gait: G, arcs: d.power.energy === 'lightning', surges: d.power.s2 === 'surge', fades: G === 'shadow', slams: G === 'titan', cuts: 'cuts.' + G, headK: big.head, handK: big.hands, trail: K.trail, spec: d, uid: d.uid, made: 1, kind: d.kind
  }; attach(id);
  // the strings of the borrowed style, minus the steps its new powers cannot join
  const W = WORDS[d.power.energy], seen = new Set(), R = []; COMBOS[G].forEach((c, i) => { let route = c.route.filter(k => !(k === 's1' && !one.link) && !(k === 's2' && !two.link)); const key = route.join(); if (route.length < 2 || seen.has(key)) return; seen.add(key); const last = route.at(-1); R.push({ name: `${W} ${STEP[i]}`, lv: c.lv, route, tip: last === 's1' ? `Ends with ${d.power.n1}.` : last === 's2' ? `One energy bar ends it with ${d.power.n2}.` : last === 'fin' ? 'Three hits or more, then Ultimate with one bar.' : route.includes('up') ? 'Launch, then jump after them.' : 'Light and Heavy in one string.' }); });
  COMBOS[id] = R;
}
const partOf = (k, id) => PARTS[k].find(p => p.id === id).name, rate = v => Math.max(1, Math.min(5, Math.round(v / 1.9)));

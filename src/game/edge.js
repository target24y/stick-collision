// An edge: advantages somebody is given on purpose. Only the Campaign hands them out, and only to rivals. It travels
// inside the match setup (p2.edge), so a recording of an unfair fight replays exactly, and a fighter without one is
// untouched: every other mode plays as it always did.
//   hp pow speed egain regen   multipliers          quick   shorter wind-up and recovery (1 = normal)
//   slip   how often a blow that would have landed is simply not there any more (0..1)
//   sure   slips even while staggered, and never drops its guard
//   crush  how much more a guard costs the person behind it        start   energy at the start of a round (0..1)
//   give   how often he lets an attack through on purpose (0..1)   floor  health never falls below this share of it (0..1),
//          and whoever has one cannot lose: once there everything is slipped, and the clock and draws go their way
//   free   his powers stop costing him anything (TARGET only)
const EDGES = {
  hard: { hp: 1.06, pow: 1.1, egain: 1.3, regen: 1.2, crush: 1.2, slip: .06, start: .34 }, expert: { hp: 1.08, pow: 1.12, speed: 1.04, egain: 1.4, regen: 1.3, crush: 1.35, slip: .1, start: .5 },
  echoHard: { hp: 1.08, pow: 1.12, speed: 1.03, egain: 1.4, regen: 1.3, crush: 1.3, slip: .08, start: .5 }, echoExpert: { hp: 1.12, pow: 1.15, speed: 1.05, egain: 1.5, regen: 1.4, crush: 1.4, slip: .13, start: .67 }
};
/** What TARGET brings to the last fight, from Easy to Expert. */
export const SEVENTH = [
  { hp: 1.2, pow: 1, slip: .3, floor: .5, start: .34 },
  { hp: 1.2, pow: 1.05, speed: 1.05, egain: 1.3, regen: 1.3, slip: .4, floor: .5, crush: 1.2, start: .67 },
  { hp: 1.8, pow: 1, speed: 1.2, egain: 3, regen: 3, quick: .8, slip: .96, sure: 1, give: .2, floor: .5, crush: 2, start: 1, free: 1 },
  { hp: 2.2, pow: 1.15, speed: 1.3, egain: 4, regen: 6, quick: .7, slip: 1, sure: 1, give: .16, floor: .5, crush: 2.6, start: 1, free: 1 }
];
/** What the challenger gets for the last fight: more health, so there is time to enjoy it. */
export const GUEST = [{ hp: 1.2 }, { hp: 1.2 }, { hp: 1.4 }, { hp: 1.4 }];
export const UNFAIR = 2;
/** The edge a campaign rival gets: n is the fight (0..6), five is the Echo, six is TARGET. Nothing before Hard, except his. */
export const edgeFor = (n, level) => n === 6 ? SEVENTH[level] : level < UNFAIR ? null : EDGES[(n === 5 ? ['echoHard', 'echoExpert'] : ['hard', 'expert'])[level - UNFAIR]];
const hasten = (q, k) => { if (k === 1 || q.on || q.vel || q.auto === undefined && !q.box || !['light', 'heavy', 'launch', 'air'].includes(q.kind)) return q; return { ...q, hits: q.hits.map((h, i) => Math.max(3 + i * 3, Math.round(h * k))), r: Math.round(q.r * k) }; };
/** The same fighter, sharpened. The original is never changed. */
export function sharpen(c, e) {
  const q = Object.create(c), by = (k, v = 1) => { q[k] = (c[k] ?? v) * (e[k] || 1); }; q.edge = e; by('hp'); by('pow'); by('egain'); by('regen', .55); q.walk = c.walk * (e.speed || 1); q.dash = c.dash * (e.speed || 1);
  q.moves = Object.fromEntries(Object.entries(c.moves).map(([k, v]) => [k, hasten(v, e.quick || 1)]));
  if (e.free) { q.endless = 1; q.moves.s1 = { ...q.moves.s1, cd: 90 }; q.moves.s2 = { ...q.moves.s2, cost: 0, cd: 50 }; }
  return q;
}

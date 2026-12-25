// CPU opponent. It sees the rival only through a delayed history buffer (its "reaction time"),
// presses the same buttons a player does, and pays the same stamina, energy and cooldowns.
// Neutral play is a sequence of small plans (hold range, bait, approach, zone, cross over, disengage), and
// everything it does lowers the odds of doing the same thing again soon.
import { COMBOS, press } from './combos.js';
export const LEVEL = [
  { name: 'Easy', delay: 28, block: .22, combo: .5, depth: 2, aggro: .55, evade: .15, ult: .2, fin: .1, brk: 0, idle: 26 },
  { name: 'Normal', delay: 20, block: .46, combo: .76, depth: 4, aggro: .8, evade: .3, ult: .5, fin: .3, brk: .012, idle: 12 },
  { name: 'Hard', delay: 15, block: .66, combo: .92, depth: 6, aggro: 1, evade: .5, ult: .8, fin: .5, brk: .03, idle: 4 },
  { name: 'Expert', delay: 12, block: .8, combo: .98, depth: 9, aggro: 1.15, evade: .65, ult: .95, fin: .65, brk: .06, idle: 0 }
];
const R = Math.random, roll = p => R() < p, span = (a, b) => a + R() * (b - a);
const pick = (W, mem) => { let t = 0; const E = Object.entries(W).map(([k, w]) => { const v = w / (1 + 2.4 * mem.filter(x => x === k).length); t += v; return [k, v]; }); let r = R() * t; for (const [k, w] of E) if ((r -= w) <= 0) return k; return E.at(-1)[0]; };
export class Brain {
  constructor(level = 1) { this.L = LEVEL[level]; this.hist = []; this.plan = { kind: 'hold', t: 20, want: 300 }; this.guard = 0; this.seen = 0; this.seenShot = null; this.did = 0; this.mem = []; this.moods = []; this.routes = []; this.route = null; this.punT = 0; }
  look(foe) { const mv = foe.mv; return { x: foe.x, y: foe.y, vx: foe.vx, atk: mv ? foe.atkId : 0, reach: mv?.box ? Math.max(...mv.box.map(b => b[1])) : 0, rush: !!(mv?.vel || mv?.step > 110), end: mv ? mv.hits.at(-1) + mv.a : 0, late: mv ? foe.mt > mv.hits.at(-1) + mv.a : false, state: foe.state, guard: foe.guarding, air: foe.y < 0 }; }
  remember(list, k, n) { list.push(k); if (list.length > n) list.shift(); }
  think(f, m) {
    const foe = m.foe(f), L = this.L, o = {}, a = f.c.ai;
    this.hist.push(this.look(foe)); if (this.hist.length > L.delay) this.hist.shift();
    if (m.phase !== 'fight' || f.seq) return o;
    const s = this.hist[0], dx = s.x - f.x, d = Math.abs(dx), to = dx >= 0 ? 'right' : 'left', away = dx >= 0 ? 'left' : 'right', p = this.plan;
    if ((f.state === 'hurt' || f.state === 'launched') && f.energy >= 200 && foe.combo > 3 && f.hp < f.maxHp * .6 && roll(L.brk)) { o.dash = true; return o; }
    if (f.mv) { if (f.connected && f.atkId !== this.did && f.mt >= f.mv.hits.at(-1)) { this.did = f.atkId; this.follow(f, o, foe); } return o; }
    if (f.state === 'down') { if (roll(.05 * (1 + L.evade))) o[Math.abs(f.x) > 560 ? (f.x > 0 ? 'left' : 'right') : roll(.7) ? away : to] = true; return o; }
    if (f.state === 'dash') { if (this.want && f.t > 4 && d < a.strike + 90) this.open(f, o, d, a); return o; }
    if (f.state !== 'free' && f.state !== 'block') return o;
    if (!f.grounded) { this.air(f, o, foe, d, to); return o; }
    // react to a visible attack
    if (s.atk && s.atk !== this.seen && !s.late && d < s.reach + (s.rush ? 250 : 110)) {
      this.seen = s.atk;
      if (roll(L.block)) { if (roll(L.evade * (.25 + a.back)) && f.stamina > 45 && Math.abs(f.x) < 700) { o.dash = true; o[away] = true; this.set('hold', 20); return o; } this.guard = span(16, 28); }
    }
    const shot = m.shots.find(q => q.owner !== f && q.age > L.delay * .6 && Math.sign(f.x - q.x) === Math.sign(q.vx) && Math.abs(f.x - q.x) < Math.abs(q.vx) * 17);
    if (shot && shot !== this.seenShot) { this.seenShot = shot; if (roll(L.block)) { if (roll(L.evade) && shot.r < 60) { o.up = true; if (roll(.6)) o[to] = true; return o; } this.guard = 26; } }
    const haz = m.pillars.find(q => q.owner !== f && q.age > L.delay * .7 && q.age < q.delay + 4 && Math.abs(q.x - f.x) < q.r + 40);
    if (haz && roll(L.evade * .2)) { o.dash = true; o[f.x < haz.x ? 'left' : 'right'] = true; return o; }
    if (m.zones.some(z => z.owner !== f && z.kind !== 'shatter') && roll(L.block * .5)) this.guard = Math.max(this.guard, 10);
    if (this.guard > 0) { this.guard--; o.down = true; if (f.stamina < 14 && f.stamina > 0 && roll(.2)) this.guard = 0; if (this.guard <= 0 && d < a.strike + 30 && roll(L.combo * .7)) { delete o.down; this.open(f, o, d, a, 1); } return o; }
    // punish a whiffed move
    if (s.late && d < a.strike + 90 && s.atk !== this.pun && roll(L.combo * .8)) { this.pun = s.atk; this.open(f, o, d, a, 1); return o; }
    if (['down', 'rise', 'roll'].includes(s.state)) { if (p.kind !== 'oki') this.set('oki', 40, span(a.want[0] * .85, a.want[1])); }
    else if (p.kind === 'oki' && s.state === 'free') this.choose(f, d, s, a);
    if (--p.t <= 0) this.choose(f, d, s, a);
    this.walk(f, o, d, s, to, away, a); return o;
  }
  set(kind, t, want) { this.plan = { kind, t, want: want ?? this.plan.want ?? 300, sway: span(20, 60), ph: R() * 6 }; this.want = kind === 'go' || kind === 'rush'; }
  /** Pick the next small plan from range, resources, position and personality. */
  choose(f, d, s, a) {
    const L = this.L, go = a.aggro * L.aggro, wall = Math.abs(f.x) > 640 && Math.sign(f.x) !== Math.sign(s.x - f.x), far = d > a.want[1] + 60;
    if (wall && d < 420) { const k = pick({ cross: 1.2, go: 1.4 * go, slip: 1, hold: .3 }, this.moods); this.remember(this.moods, k, 4); this.set(k, k === 'hold' ? 24 : 50); return; }
    const k = pick({ hold: 1.1 - go * .35 + L.idle * .05, bait: .9, go: 2.2 * go, rush: (far ? 1.6 : .8) * go * a.run, zone: f.cd <= 0 || f.energy >= 100 ? a.zone * 2.6 : 0, back: a.back * (d < a.want[0] ? 2.2 : .5), cross: a.cross * 1.4, leap: a.air * 1.6 }, this.moods);
    this.remember(this.moods, k, 4); this.set(k, { hold: span(24, 60) + L.idle, bait: span(34, 60), go: 80, rush: 60, zone: 46, back: span(24, 44), cross: 40, leap: 40 }[k], span(...a.want));
  }
  walk(f, o, d, s, to, away, a) {
    const p = this.plan, L = this.L, keep = (w, slack = 34) => { if (d > w + slack) o[to] = true; else if (d < w - slack && Math.abs(f.x) < 790) o[away] = true; };
    if (f.energy >= 300 && d >= a.ult[0] && d <= a.ult[1] && s.state === 'free' && !s.air && roll(L.ult * .05)) { o.ult = true; return; }
    switch (p.kind) {
      case 'hold': case 'oki': keep(p.want + Math.sin(p.t * .09 + p.ph) * p.sway); break;
      case 'bait': { const u = p.t % 30; o[u > 13 && d > a.strike + 30 ? to : away] = true; if (s.atk && s.late && d < 260) this.set('go', 60); break; }
      case 'back': if (f.stamina > 60 && !p.done && d < 230 && Math.abs(f.x) < 620) { p.done = 1; o.dash = true; } o[away] = true; if (Math.abs(f.x) > 760) p.t = 0; break;
      case 'zone': if (!p.done && s.state === 'free') { const s1 = f.cd <= 0 && d >= a.s1[0] && d <= a.s1[1], s2 = f.energy >= 100 && d >= a.s2[0] && d <= a.s2[1] && !((f.id === 'voltage' || f.c.surges) && f.buff); if (s1 || s2) { p.done = 1; p.t = 6; o.special = true; if (s2 && (!s1 || roll(.35))) o.down = true; return; } } keep((a.s1[0] + a.s1[1]) / 2, 70); break;
      case 'cross': if (!p.done && d < 330) { p.done = 1; o.up = true; } o[to] = true; break;
      case 'slip': if (!p.done && f.stamina > 30) { p.done = 1; o.up = true; o[to] = true; } else o[to] = true; break;
      case 'leap': if (d > 380) o[to] = true; else if (!p.done) { p.done = 1; o.up = true; o[to] = true; } break;
      case 'rush': case 'go': {
        if (d > 260 && f.stamina > 50 && !p.done && (p.kind === 'rush' || roll(.05))) { p.done = 1; o.dash = true; o[to] = true; return; }
        if (d < a.strike + (f.run ? 60 : 12)) { if (s.air && roll(.7)) { if (d < 150) this.open(f, o, d, a, 0, 'dh'); return; } this.open(f, o, d, a); } else o[to] = true;
      }
    }
  }
  /** Start an attack, avoiding whatever it opened with last. */
  open(f, o, d, a, sure, force) {
    this.want = false; const W = { ...a.open }; if (f.cd > 0 || d < a.s1[0] * .8) delete W.s1; if (f.energy < 100 || d < a.s2[0] || d > a.s2[1] || ((f.id === 'voltage' || f.c.surges) && f.buff)) delete W.s2; if (sure) { delete W.jump; delete W.s1; W.l1 *= 1.6; } if (d < 150) delete W.da;
    let k = force || pick(W, this.mem); this.remember(this.mem, k, 5); this.set('hold', 14 + this.L.idle); this.route = null;
    if (k === 'da' && f.state !== 'dash' && !f.run) { if (f.stamina > 40) { this.set('rush', 24); o.dash = true; o[f.dir > 0 ? 'right' : 'left'] = true; return; } k = 'l1'; }
    if (k === 'jump') { o.up = true; o[f.dir > 0 ? 'right' : 'left'] = true; return; } if (k === 'l1' || k === 'da') o.light = true; else if (k === 'h') o.heavy = true; else if (k === 'dh') o.heavy = o.down = true; else { o.special = true; if (k === 's2') o.down = true; }
  }
  air(f, o, foe, d, to) {
    const dy = foe.y - f.y; o[to] = d > 70; if (this.route?.keys[0] === 'a1' && foe.state === 'launched') { if (f.vy > -11 || Math.abs(dy) < 120) { o.light = true; this.route.keys.shift(); this.route.prev = 'a1'; } return; }
    if (f.airAtk < 1 && d < 170 && f.vy > -6 && Math.abs(dy) < 230 && roll(.1 * this.L.aggro + .03)) o[f.vy > 4 && roll(.65) ? 'heavy' : 'light'] = true;
    else if (f.airJumps < f.c.airJumps && f.vy > 0 && d < 260 && roll(.02)) o.up = true;
  }
  /** After its own hit lands: follow a route from the combo library, choosing ones it has not used lately. */
  follow(f, o, foe) {
    const L = this.L, k = f.mvKey; if (f.connected !== 'hit') { if (!roll(L.combo * .4)) return; const n = f.mv.n || {}; if (n.l && roll(.7)) o.light = true; else if (n.h && roll(.35)) o.heavy = true; return; }
    if (!roll(L.combo)) { this.route = null; return; }
    if (f.combo >= 3 && f.energy >= 100 && f.mv.kind !== 'air' && f.grounded && !f.used.has('fin') && roll(L.fin * .22 * (foe.hp < foe.maxHp * .3 ? 3 : 1))) { o.ult = true; return; }
    let r = this.route; if (!r || r.prev !== k) {
      const can = COMBOS[f.id].filter(c => c.route.includes(k)).map(c => [c, c.route.indexOf(k)]).filter(([c, i]) => i < c.route.length - 1 && (c.route[i + 1] !== 's1' || f.cd <= 0) && (!c.route.includes('s2') || f.energy >= 100) && (!c.route.includes('fin') || f.energy >= 100 && roll(L.fin)));
      if (!can.length) { this.tail(f, o); return; } const W = {}; can.forEach(([c]) => W[c.name] = 1 + c.lv * .35); const name = pick(W, this.routes), [c, i] = can.find(q => q[0].name === name); this.remember(this.routes, name, 4); r = this.route = { keys: c.route.slice(i + 1), prev: k, left: L.depth };
    }
    if (!r.keys.length || r.left-- <= 0) { this.route = null; this.tail(f, o); return; }
    const key = r.keys.shift(); if ((key === 's1' && f.cd > 0) || (key === 's2' && f.energy < 100) || (key === 'fin' && (f.energy < 100 || f.combo < 3))) { this.route = null; this.tail(f, o); return; }
    Object.assign(o, press(f.id, k, key)); r.prev = key; if (key === 'up') r.prev = 'a1';
  }
  tail(f, o) { const L = this.L, n = f.mv.n || {}; if (f.mv.kind === 'air') { if (n.h && roll(.8)) o.heavy = true; return; } if (f.combo >= 3 && f.energy >= 100 && roll(L.fin * .35)) o.ult = true; else if (f.cd <= 0 && f.mv.kind !== 'special' && roll(.3)) o.special = true; else if (f.mv.kind === 'heavy' && f.stamina > 60 && roll(.2 * L.aggro)) { o.dash = true; this.want = true; } }
}

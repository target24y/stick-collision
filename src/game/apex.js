// The mind TARGET brings to the last fight of the Campaign on Hard and Expert. An ordinary rival sees you a quarter of a
// second late. He sees the button go down. He still presses the same buttons as everybody else, so all of it is recorded.
import { Brain, LEVEL } from './ai.js';
import { UNFAIR } from './edge.js';
const R = Math.random, roll = p => R() < p;
const PERFECT = { name: 'Seventh', delay: 1, block: 0, combo: 1, depth: 99, aggro: 2.2, evade: 1, ult: 1, fin: 1, brk: 1, idle: 0 };
/** Quicker eyes for the six when the Campaign is unfair. */
const SHARP = [{ ...LEVEL[3], delay: 12 }, { ...LEVEL[3], delay: 10, block: .86, evade: .7, combo: 1, aggro: 1.15, brk: .1, ult: 1, fin: .8 }];
export class Apex extends Brain {
  constructor() { super(3); this.L = PERFECT; this.toy = this.dare(); this.shown = 0; this.bold = 0; this.seenSlips = 0; this.round = 1; }
  /** How long he will stand there and let you try, and how many of your best he will step around before he answers. */
  dare() { this.duck = 4 + (R() * 6 | 0); this.poke = roll(.55); return 260 + R() * 220 | 0; }
  think(f, m) {
    const foe = m.foe(f), o = {}, d = Math.abs(foe.x - f.x), to = foe.x >= f.x ? 'right' : 'left', away = to === 'left' ? 'right' : 'left', a = f.c.ai;
    if (m.phase !== 'fight' || f.seq) return super.think(f, m);
    if ((f.state === 'hurt' || f.state === 'launched') && f.energy >= 200 && foe.combo > 4) { o.dash = true; return o; }
    if (f.mv || f.state !== 'free' || !f.grounded) return super.think(f, m);
    const node = m.zones.some(z => z.owner === f && z.form === 'node' && !z.gone), left = foe.mv ? foe.mv.hits.at(-1) + foe.mv.a + foe.mv.r - foe.mt : 0, near = d < a.strike + 24;
    this.hist = [this.look(foe)]; const st = m.stats[f.side]; if (m.round !== this.round) { this.round = m.round; this.toy = this.dare(); }
    // on the floor: he does not hurry. He sets the point where they will get up, or just stands there and lets them look
    if (['down', 'roll', 'rise'].includes(foe.state)) { if (this.toy <= 0 && roll(.12)) this.toy = this.dare(); if (!node && f.cd <= 0 && d > 90 && d < 340) { o.special = true; return o; } if (d > 210) o[to] = true; else if (d < 130) o[away] = true; return o; }
    // he lets you try. Nothing you throw arrives, and when he has seen enough he answers
    if (this.toy > 0 && m.clock > 1200) {
      if (foe.mv) this.bold = 100; else if (this.bold > 0) this.bold--; this.toy -= foe.guarding ? 4 : d > 420 || !this.bold ? 2 : 1; const n = st.slips - this.seenSlips; this.seenSlips = st.slips; if (n > 0 && (this.duck -= 1) <= 0) this.toy = 0; else { if (d > 215) o[to] = true; else if (d < 105) o[away] = true; return o; }
    }
    this.seenSlips = st.slips;
    // committed to something: the answer is already on its way
    if (foe.mv && !foe.mv.ult || foe.state === 'pre' || foe.state === 'block' || foe.guarding) {
      if (near && foe.y > -70 && !foe.mv?.ult) { this.remember(this.mem, 'l1', 5); if (foe.guarding || foe.state === 'block') o.heavy = true; else o.light = true; return o; }
      if (near && foe.y <= -70) { o.heavy = o.down = true; return o; }
      if (d > 230 && f.cd <= 0 && (left > 14 || roll(.12))) { o.special = o.down = true; return o; }
      if (d < 420 && left > 8) { o.dash = true; o[to] = true; this.want = true; return o; }
    }
    if (foe.y < -60 && d < 200 && foe.vy > -4) { o.heavy = o.down = true; return o; }
    if (near) { this.open(f, o, d, a, 1); return o; }
    if (f.cd <= 0 && d > 250 && roll(.05)) { o.special = true; if (node || roll(.6)) o.down = true; return o; }
    if (d > 300 && f.stamina > 30 && roll(.08)) { o.dash = true; o[to] = true; this.want = true; return o; }
    o[to] = true; return o;
  }
  follow(f, o, foe) {
    // sometimes a tap on the shoulder is enough, and it starts again
    if (this.poke && f.combo >= 2 && f.mv.kind !== 'launch') { this.poke = false; this.toy = this.dare(); return; }
    if (f.connected !== 'hit') { const n = f.mv.n || {}; if (n.h) o.heavy = true; else if (n.l) o.light = true; else if (f.energy >= 100 && f.cd <= 0) o.special = o.down = true; return; }
    if (f.mv.kind !== 'air' && f.grounded && f.combo >= 3 && f.mv.kind !== 'cine') { // once a round, all of it. Until then he saves up for it
      const due = this.shown !== this.round && foe.hp > foe.maxHp * .22; if (f.energy >= 300 && (due || roll(.25))) { this.shown = this.round; o.ult = o.down = true; return; } if (f.energy >= (due ? 380 : 100) && !f.used.has('fin') && (f.combo >= 5 || roll(.3))) { o.ult = true; return; } }
    super.follow(f, o, foe);
  }
}
/** Whoever should be thinking for this campaign rival. */
export const mindFor = (n, level) => level < UNFAIR ? new Brain(n === 6 ? level + 1 : Math.max(0, level + (n < 2 ? -1 : n === 5 ? 1 : 0))) : n === 6 ? new Apex() : Object.assign(new Brain(3), { L: SHARP[level - UNFAIR] });

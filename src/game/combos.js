// The combo library. Each route is a list of moves; the buttons are worked out from the move graph, so the
// training mode, the demonstration player and the CPU can never disagree about how a combo is performed.
import { CHARS } from './characters.js';
const C = (name, lv, route, tip) => ({ name, lv, route: route.split(' '), tip });
export const LEVELS = ['Starter', 'Advanced', 'Expert'];
export const COMBOS = {
  phantom: [
    C('Five Winds', 0, 'l1 l2 l3 l4 l5', 'Five taps. The last kick sends them across the arena.'),
    C('Turning Tide', 0, 'l1 l2 lh l3 h', 'The slide carries you under and out the other side.'),
    C('Double Crescent', 0, 'l1 h h2', 'The quickest route into a spinning finish.'),
    C('Sky Ladder', 1, 'dh up a1 a2 a3 ah', 'Hold guard with Heavy to launch, then jump after them.'),
    C('Phase Thread', 1, 'l1 l2 l3 s1', 'Phase Strike passes through, so you end up behind them.'),
    C('Gale Lift', 1, 'l1 l2 l3 l4 s2', 'One energy bar turns the string into a rising spiral.'),
    C('Afterimage Waltz', 2, 'l1 l2 lh l3 l4 fin', 'Three hits or more, then Ultimate with one bar.')],
  titan: [
    C('Quarry', 0, 'l1 l2 l3', 'Three blows. Each one starts in the floor.'),
    C('Hammerfall', 0, 'h h2 h3', 'Slow, armoured, and it ends at the far wall.'),
    C('Stomp and Swing', 0, 'l1 lh h3', 'The stomp holds them still for the big swing.'),
    C('Tower Drop', 1, 'dh up a1 a2 ah', 'Launch, climb after them, hammer them back down.'),
    C('Avalanche', 1, 'l1 l2 h2 s2', 'One energy bar carries the whole pile forward.'),
    C('Aftershock', 1, 'l1 lh s1', 'The stomp buys time for Ground Breaker.'),
    C('Landslide', 2, 'l1 l2 h2 fin', 'Three hits or more, then Ultimate with one bar.')],
  shadow: [
    C('Four Threads', 0, 'l1 l2 l3 l4', 'It vanishes in the middle of the string.'),
    C('Broken Puppet', 0, 'l1 h h2', 'Ends upside down. Do not ask how.'),
    C('Wrong Side', 0, 'l1 l2 lh l3 l4', 'Heavy after two hits comes up behind them.'),
    C('Hanging Garden', 1, 'dh up a1 a2 ah', 'The drill straight down bounces them off the floor.'),
    C('Umbral Exchange', 1, 'l1 l2 s1', 'Trade places in the middle of the string.'),
    C('Many Hands', 1, 'l1 l2 lh s2', 'One energy bar. The floor finishes the job.'),
    C('Mirror Court', 2, 'l1 l2 lh h2 fin', 'Three hits or more, then Ultimate with one bar.')],
  voltage: [
    C('Fuse Box', 0, 'l1 l2 l3 l4', 'Four taps, nine hits.'),
    C('Live Wire', 0, 'l1 l2 lh h2', 'The lunge closes any gap the jabs leave.'),
    C('Short Circuit', 0, 'l1 h h2', 'Leap in, spin out.'),
    C('Skyline', 1, 'l1 l2 l3 dh up a1 a2 ah', 'Heavy after three hits launches on its own.'),
    C('Arc Flash', 1, 'l1 l2 lh s1', 'Finish at range with a bolt.'),
    C('Surge', 1, 'l1 l2 l3 s2', 'One energy bar. You come out of it overcharged.'),
    C('Overload', 2, 'l1 l2 l3 fin', 'Three hits or more, then Ultimate with one bar.')],
  frost: [
    C('Snowfall', 0, 'l1 l2 l3', 'Two turns and a standing split.'),
    C('Long Winter', 0, 'h h2', 'The blade reaches further than anyone expects.'),
    C('Thin Ice', 0, 'l1 l2 lh l3 h2', 'The slide takes their feet, the kick takes the rest.'),
    C('Aurora', 1, 'l1 l2 lh dh up a1 a2 ah', 'Heavy out of the slide launches on its own.'),
    C('Hailstorm', 1, 'l1 l2 l3 s1', 'Shards catch them as they drift back.'),
    C('Ice Garden', 1, 'l1 l2 lh s2', 'One energy bar raises the glacier under them.'),
    C('Winter Garden', 2, 'l1 l2 lh l3 fin', 'Three hits or more, then Ultimate with one bar.')],
  inferno: [
    C('Wheel of Fire', 0, 'l1 l2 l3 l4', 'Left, right, round, over.'),
    C('Backdraft', 0, 'h h2 h3', 'Three huge arcs. Commit to it.'),
    C('Kindling', 0, 'l1 l2 lh h2 h3', 'The low sweep opens the way for the big ones.'),
    C('Updraft', 1, 'dh up a1 a2 ah', 'Launch and burn them all the way down.'),
    C('Ember Trail', 1, 'l1 l2 l3 s1', 'Send a fireball after them.'),
    C('Cyclone', 1, 'l1 l2 l3 s2', 'One energy bar keeps the wheel spinning.'),
    C('Wildfire Rush', 2, 'l1 l2 lh l3 fin', 'Three hits or more, then Ultimate with one bar.')]
};
/** Buttons for one step of a route, given the move before it. */
export function press(id, prev, key) {
  if (key === 'up') return { up: true }; if (key === 'fin' || key === 'ult') return { ult: true }; if (key === 's1') return { special: true }; if (key === 's2') return { special: true, down: true };
  const n = CHARS[id].moves[prev]?.n; if (n) { if (n.l === key) return { light: true }; if (n.h === key) return { heavy: true }; }
  if (key === 'dh') return { heavy: true, down: true }; return key[0] === 'a' ? (key === 'ah' ? { heavy: true } : { light: true }) : key === 'h' ? { heavy: true } : { light: true };
}
/** Plays a route on a live fighter by pressing buttons at sensible moments. */
export class Runner {
  constructor(route, start = 0) { this.route = route; this.i = start; this.wait = 0; this.tries = 0; this.failed = false; }
  get done() { return this.i >= this.route.length; }
  think(f, foe) {
    if (this.done || this.failed) return {}; const key = this.route[this.i], prev = this.route[this.i - 1];
    if (this.sent) { if (key === 'up' ? !f.grounded || f.state === 'pre' : f.mvKey === key && f.mv) { this.sent = 0; this.i++; this.wait = 0; return {}; } if (++this.sent > 18) { this.sent = 0; if (++this.tries > 2) this.failed = true; } return {}; }
    this.wait++; if (this.wait > 90) { this.failed = true; return {}; }
    if (this.i > 0 && prev !== 'up') { if (!f.mv) { if (this.wait > 40) this.failed = true; if (this.i > 0 && !f.combo) this.failed = true; } else if (f.connected !== 'hit' || f.mt < f.mv.hits.at(-1)) return {}; }
    if (prev === 'up' && (f.state === 'pre' || f.grounded || f.vy < -9 && Math.abs(f.y - foe.y) > 80)) return {};
    this.sent = 1; return press(f.id, prev, key);
  }
}

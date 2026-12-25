// Actors: fighters with nobody to fight. They borrow the whole body of a fighter (springs, planted feet, cloth)
// and replace only what it does when it is standing still.
import { Fighter } from '../game/fighter.js';
import { V, YAW, LEAN, ROT, LEN } from '../game/poses.js';
import { dress, stepLook } from '../render/rig.js';
// Somebody at ease stands on straight legs with loose arms, which a fighter never does.
const p = a => { if (a[1] > 112) { a[1] += 3; a[8] *= .78; a[10] *= .78; for (const i of [4, 6]) { const d = Math.hypot(a[i], a[i + 1]); if (a[i + 1] < -62 && d < 81) { a[i] *= .72; a[i + 1] = -Math.sqrt(6560 - a[i] * a[i]); } } } return V(a); };
/** [hip x, hip y, lean, head, front hand xy, back hand xy, front foot xy, back foot xy, roll]. Hands hang from the shoulder. */
export const ACTS = {
  stand: p([0, 118, .03, 0, 13, -73, -11, -74, 15, 0, -15, 0]), rest: p([-2, 116, .1, .1, 16, -70, -8, -72, 18, 0, -16, 0]), hips: p([0, 118, -.05, -.05, 26, -40, -24, -40, 22, 0, -20, 0]),
  crossed: p([-2, 117, -.06, 0, 30, -26, 26, -32, 18, 0, -18, 0]), point: p([4, 115, .12, 0, 78, 6, -14, -66, 28, 0, -20, 0]), offer: p([3, 115, .14, .06, 64, -16, -10, -68, 24, 0, -18, 0]), both: p([2, 116, .1, .04, 58, -20, 48, -24, 22, 0, -18, 0]),
  chest: p([-1, 117, .06, .12, 16, -20, -10, -72, 16, 0, -14, 0]), think: p([-2, 117, .04, .1, 24, 8, 22, -34, 18, 0, -16, 0]), down: p([-2, 114, .24, .5, 15, -72, -4, -74, 16, 0, -14, 0]), up: p([-2, 118, -.1, -.52, 16, -72, -14, -72, 16, 0, -18, 0]), away: p([-4, 116, -.04, -.16, 14, -72, -16, -70, 12, 0, -20, 0]),
  shrug: p([0, 117, -.04, .1, 50, -26, -46, -26, 20, 0, -20, 0]), wave: p([0, 118, -.03, -.08, 36, 66, -12, -72, 16, 0, -16, 0]), fists: p([2, 108, .2, .05, 30, -50, 6, -56, 30, 0, -30, 0]), shout: p([8, 108, .34, -.22, 40, -52, -30, -60, 36, 0, -30, 0]), recoil: p([-10, 108, -.3, -.1, 50, 14, 30, -2, 28, 0, -30, 0]),
  kneel: p([-4, 58, .16, .14, 26, -52, -8, -58, 40, 0, -44, 5]), tend: p([2, 56, .5, .24, 52, -56, 30, -60, 42, 0, -42, 5]), ear: p([8, 42, 1.3, .28, 44, -44, 66, -40, 26, 2, -48, 4]), sit: p([-10, 17, -.08, .1, 40, -18, 16, -34, 58, 0, 40, 0]), chair: p([-6, 44, .1, .06, 34, -34, 10, -44, 48, 0, 34, 0]), duck: p([-6, 22, .7, .5, 22, 26, 8, 30, 44, 0, 14, 0]), climb: p([4, 112, .3, -.1, 40, -14, -34, -40, 40, 44, -30, 0]), slump: p([-12, 17, .36, .42, 34, -36, 18, -46, 58, 0, 38, 0]), lie: p([0, 19, -.05, .1, 20, 30, -16, 22, 14, -84, -4, -88, -1.52]), curl: p([0, 19, .5, .5, 34, 16, 20, 20, 52, -46, 36, -56, -1.4]),
  bow: p([-8, 114, .72, .3, 22, -66, 8, -70, 14, 0, -14, 0]), reach: p([10, 108, .3, -.1, 76, 12, -10, -66, 36, 0, -24, 0]), carry: p([-4, 114, -.04, .16, 42, -34, 38, -40, 20, 0, -18, 0]), sweep: p([2, 114, .26, .2, 44, -44, 26, -20, 26, 0, -22, 0]), work: p([2, 114, .24, .2, 50, -22, 40, -28, 24, 0, -20, 0]), hold: p([-6, 92, .22, .16, 40, 34, 26, 32, 34, 0, -44, 0]), stagger: p([-8, 86, .42, .3, 20, -60, 14, -26, 30, 0, -34, 0]), listen: p([2, 116, .1, .22, 18, 26, -12, -70, 20, 0, -18, 0]), laugh: p([-6, 114, -.2, -.34, 20, -26, 12, -36, 20, 0, -20, 0]), arms: p([0, 118, -.08, -.22, 66, 22, -66, 22, 20, 0, -20, 0]), kite: p([4, 114, -.12, -.4, 48, 62, 24, -40, 34, 0, -28, 0]),
  bar: p([0, 112, -.02, -.1, 80, -8, -80, -8, 34, 0, -34, 0]), proud: p([0, 119, -.1, -.14, 24, -42, -26, -42, 20, 0, -20, 0]), read: p([-1, 116, .06, .34, 44, -34, 36, -38, 16, 0, -16, 0])
};
const talky = { titan: .5, frost: .45, phantom: .55, shadow: .8, cantor: .6, voltage: 1.7, inferno: 1.35, tam: 1.3 };
export class Actor extends Fighter {
  constructor(id, x, dir, act = 'stand', skin = 0) { super(id, 0, skin, () => .5); this.act = act; this.reach = 12080; this.mood = 'calm'; this.sway = Math.random() * 99; this.say = 0; this.goal = null; this.pace = 0; this.after = null; this.alpha = 1; this.hp = this.maxHp = 100; this.lift = 0; this.stand(x, dir, this.posed(new Float32Array(LEN))); dress(this); for (let i = 0; i < 40; i++) stepLook(this, false); }
  /** What this body is doing, before breath and speech. Hovering Shadow holds the same shapes a little off the ground. */
  posed(T) { const own = this.act === 'idle' || !ACTS[this.act]; T.set(own ? this.L.idle : ACTS[this.act]); if (this.c.hover && !own && T[1] > 70) { T[1] += 20; T[9] += 26; T[11] += 16; T[8] -= 6; T[10] -= 6; } if (this.c.thick > 1.2 && T[1] > 90) { T[8] += 9; T[10] -= 9; T[4] += 8; T[6] -= 4; } return T; }
  stance(T, L, A, sp) {
    if (Math.abs(sp) > .7) return super.stance(T, L, A, sp); this.posed(T); const b = Math.sin((A + this.sway) * .05), k = talky[this.id] ?? .9; if (this.still) return !this.c.hover; T[1] += b * 1.5; T[LEAN] += b * .012; T[5] += b * 1.6; T[7] += b * 1.4;
    if (this.say > 0) { const q = (A + this.sway) * .11, m = Math.min(1, this.say / 8) * k, lying = Math.abs(T[ROT]) > 1 ? .2 : 1; T[4] += Math.sin(q * .83) * 9 * m * lying; T[5] += (Math.sin(q * 1.21) * 11 + 7) * m * lying; T[6] += Math.cos(q * .7) * 5 * m * lying; T[3] += Math.sin(q * 1.7) * .05 * m; T[0] += Math.sin(q * .31) * 3 * m; }
    if (this.shake > 0) { T[0] += Math.sin(A * 1.9) * this.shake; T[3] += Math.sin(A * 1.3) * .02 * this.shake; } if (this.c.hover) { const h = Math.sin(A * .05) * 6; T[1] += h; T[9] += h; T[11] += h; return false; } return true;
  }
  /** Walk somewhere. pace: 1 strolls, 2 hurries. */
  go(x, pace = 1) { this.goal = x; this.pace = pace; if (Math.abs(x - this.x) > 4) this.turn(x > this.x ? 1 : -1); return this; }
  do(act) { this.act = act; this.idleT = 0; this.ease = 14; return this; }
  step() {
    this.t++; this.animate(); this.animT++; if (this.say > 0) this.say--; if (this.shake > 0) this.shake *= .95; let want = 0;
    if (this.goal !== null) { const d = this.goal - this.x; if (Math.abs(d) < 3) { this.goal = null; if (this.after) { const a = this.after; this.after = null; a(this); } } else want = Math.sign(d) * Math.min(this.c.walk * (this.pace > 1 ? 1.35 : .62), Math.max(.8, Math.abs(d) * .1)); } else if (this.steer) want = this.steer * this.c.walk * (this.pace > 1 ? 1.5 : .86);
    this.run = this.pace > 1 && Math.abs(want) > 3 ? 1 : 0; this.vx += (want - this.vx) * .2; if (Math.abs(this.vx) < .05) this.vx = 0; this.x += this.vx; if (this.run) this.phase = (this.phase || 0) + Math.abs(this.vx) * .034;
    this.pickPose({ phase: '', winner: null, cine: null }); stepLook(this, false); return this;
  }
}
export const spin = a => { a.pose[YAW] = 0; };

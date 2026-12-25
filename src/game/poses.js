// Pose maths and shared reactions. A pose is 14 numbers solved by inverse kinematics at draw time:
// hip x, hip height, torso lean, head tilt, front hand xy, back hand xy (from the shoulder),
// front foot xy, back foot xy (from the ground point under the fighter), body rotation about the hip in
// radians (positive = forward), and yaw in whole turns (a turn on the spot, seen side-on).
// x is forward, y is up.
export const LEN = 14;
export const LEAN = 2;
export const ROT = 12;
export const YAW = 13;
/** Build a pose from a short list. Missing rotation and yaw default to zero. */
export const V = a => { const p = new Float32Array(LEN); p.set(a); return p; };
const BASE = { hx: 0, hy: 97, lean: .16, head: 0, hF: [46, 4], hB: [24, -6], fF: [36, 0], fB: [-38, 0], rot: 0, yaw: 0 };
export function P(o = {}) { const p = { ...BASE, ...o }; return V([p.hx, p.hy, p.lean, p.head, ...p.hF, ...p.hB, ...p.fF, ...p.fB, p.rot, p.yaw]); }
// Being hit. Each reaction is an impact pose followed by the pose the body sags into.
export const REACT = {
  head: [V([-20, 91, -.52, -.7, 26, -20, -40, 14, 42, 0, -46, 0]), V([-12, 88, -.12, .25, 34, -30, -8, -30, 40, 0, -46, 0])],
  gut: [V([-24, 82, .82, .35, 34, -52, 22, -58, 34, 0, -56, 0]), V([-14, 82, .5, .3, 20, -46, 6, -48, 36, 0, -48, 0])],
  low: [V([-8, 70, .5, -.2, 50, 6, -46, 20, 22, 0, -50, 10]), V([-6, 78, .35, .1, 40, -20, -20, -20, 34, 0, -46, 0])],
  spin: [V([-14, 90, -.1, -.3, 56, 20, -56, 26, 30, 0, -36, 0, 0, .3]), V([-10, 84, .3, .2, 30, -30, -20, -34, 38, 0, -44, 0, 0, 1])],
  lift: [V([-10, 104, -.35, -.5, 30, 40, -30, 50, 36, 8, -30, 0]), V([-8, 96, -.1, 0, 36, 0, -20, 0, 36, 0, -38, 0])],
  shove: [V([-26, 84, .1, .3, 60, 10, 50, -6, 52, 0, -52, 0]), V([-16, 86, .25, .1, 44, -10, 10, -20, 44, 0, -48, 0])]
};
export const BODY = {
  limp: V([0, 92, -.4, -.45, 34, 44, -10, 58, 40, 22, 2, 16]), limpF: V([0, 92, .5, .4, 40, 30, 10, 40, 30, 10, -26, 24]),
  back: V([0, 17, -.05, .1, 18, 56, -22, 40, 12, -88, -6, -92, -1.52]), front: V([0, 17, .06, -.1, 30, 40, -20, 30, 8, -90, -12, -86, 1.52]),
  rise: V([0, 56, .8, .1, 30, -58, -6, -46, 42, 0, -46, 0]), kneel: V([-4, 54, .62, .5, 30, -56, -14, -58, 44, 0, -40, 4]), flip: V([0, 104, .9, .5, 34, -52, 24, -56, 30, 62, 6, 56]), roll: V([0, 46, 1.1, .7, 26, -34, 14, -40, 26, 12, -8, 14]),
  frozen: V([-6, 92, -.2, -.3, 40, 26, -30, 20, 38, 0, -36, 0]), dizzy: V([0, 84, .4, .5, 12, -66, -6, -66, 38, 0, -36, 0]), charge: V([-4, 86, .22, .1, 52, -30, -52, -26, 48, 0, -52, 0])
};
export const lerp = (a, b, u) => a + (b - a) * u;
export function mixPose(out, a, b, u) { for (let i = 0; i < LEN; i++) out[i] = a[i] + (b[i] - a[i]) * u; return out; }
// How far ahead of the beat each channel runs, in frames. Hips lead, the torso follows, loose hands and the
// head arrive last, so a strike travels through the body instead of every joint moving at once.
const LEAD = [1.6, 1.4, .8, -.8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], LIMB = { hF: 4, hB: 6, fF: 8, fB: 10 };
/** Smooth curve through the keys (monotone cubic), with a hard acceleration into keys flagged as strikes. */
function channel(K, i, t) {
  let k = 0; while (k < K.length - 1 && K[k + 1][0] <= t) k++;
  const a = K[k], b = K[k + 1]; if (!b) return a[1][i]; const h = b[0] - a[0]; if (h <= 0) return b[1][i];
  let u = Math.max(0, (t - a[0]) / h); const y0 = a[1][i], y1 = b[1][i]; if (b[2]) return y0 + (y1 - y0) * (u * u * (1.6 - .6 * u));
  const z = K[k - 1], c = K[k + 2], s = (y1 - y0) / h, s0 = z && !a[2] ? (y0 - z[1][i]) / Math.max(1, a[0] - z[0]) : 0, s1 = c && !c[2] ? (c[1][i] - y1) / Math.max(1, c[0] - b[0]) : 0;
  const m0 = s0 * s > 0 ? Math.sign(s) * Math.min(Math.abs(s0 + s) / 2, 3 * Math.abs(s)) : 0, m1 = s1 * s > 0 ? Math.sign(s) * Math.min(Math.abs(s1 + s) / 2, 3 * Math.abs(s)) : 0, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
}
export function sample(K, t, limb, out) {
  const L = LIMB[limb] ?? -1; for (let i = 0; i < LEN; i++) { let d = LEAD[i]; if (i > 3 && i < 8 && i !== L && i !== L + 1) d = -1.2; out[i] = channel(K, i, Math.max(0, t + d)); } return out;
}
/**
 * Lay an animation out in time. The first key is wherever the body is now, so attacks flow out of each other.
 * hits = frames at which each strike pose lands, a = frames it is held, r = recovery.
 */
export function timeline(anim, from, hits, a, r) {
  const K = [[0, from]], W = anim.W, S = anim.S, F = anim.F, s = hits[0], last = Math.max(1, s - Math.min(4, Math.max(2, s * .4)));
  W.forEach((p, i) => K.push([Math.max(.5, last * (i + 1) / W.length), p])); let hold = 0;
  hits.forEach((h, i) => { const p = S[Math.min(i, S.length - 1)], gap = i + 1 < hits.length ? hits[i + 1] - h : 99; K.push([h, p, 1]); hold = Math.min(a, Math.max(1, gap * .45)); K.push([h + hold, p]); });
  const e = hits.at(-1) + hold; F.forEach((p, i) => K.push([e + r * .62 * (i + 1) / F.length, p])); return K;
}

// The camera. It knows a handful of shots and moves between them with damped springs, so it eases in and out of every
// change and never jumps. Fighters always stay inside the frame: every shot is widened until both fit when both matter.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixn = (a, b, u) => a + (b - a) * u, soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/** Critically damped spring: value, velocity slot, target, and roughly how many frames it takes to arrive. */
const chase = (o, k, to, time) => { const w = 2 / time, x = w, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = o[k] - to, v = 'v' + k, q = o[v] + w * d; o[v] = (o[v] - w * q) * e; o[k] = to + (d + q) * e; };
// One camera move per ultimate, in frames of the 84 frame gathering: [frame, zoom, roll, sideways, up]. Zoom eases between.
const ULT = {
  phantom: [[0, 1.22, 0, 60, 0], [34, 1.42, -.018, 40, 0], [46, 1.55, -.034, 70, 6], [84, 1.3, .012, 190, 0]],
  titan: [[0, 1.2, 0, 40, 0], [40, 1.38, .008, 20, -34], [84, 1.6, .014, 10, -58]],
  shadow: [[0, 1.62, .02, 10, -26], [36, 1.5, .012, 10, -30], [60, 1.1, -.006, 90, -26], [84, 1.04, -.01, 120, -20]],
  voltage: [[0, 1.2, 0, 30, 0], [28, 1.34, 0, 14, -40], [40, 1.5, .022, 8, -72], [84, 1.24, -.008, 90, -48]],
  frost: [[0, 1.16, .02, 60, 0], [50, 1.36, -.008, 30, -14], [84, 1.46, -.022, 60, -10]],
  inferno: [[0, 1.2, 0, 30, 0], [70, 1.72, .012, 8, 8], [84, 1.8, .016, 4, 10]]
};
const shot = (S, t) => { let k = 0; while (k < S.length - 1 && S[k + 1][0] <= t) k++; const a = S[k], b = S[k + 1] || a, u = b === a ? 0 : soft((t - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map(i => mixn(a[i], b[i], u)); };
export class Camera {
  constructor() { this.VW = 1280; this.reset(); }
  reset(z = 1.3, x = 0) { Object.assign(this, { x, y: 0, z, r: 0, vx: 0, vy: 0, vz: 0, vr: 0, lead: 0, kick: 0, bars: 0, name: '', t: 0, p: null }); }
  /** Widest zoom that still shows everything between two points, with room at the edges. */
  fit(a, b, pad = 190) { return this.VW / (Math.abs(a - b) + pad * 2); }
  /** style: full, subtle or off. free: nobody is playing, so take cinematic liberties (replays, title screen). */
  step(m, style, free) {
    this.t++; this.p = [this.x, this.y, this.z, this.r]; const [a, b] = m.f, off = style === 'off', full = style === 'full', d = Math.abs(a.x - b.x), fin = m.f.find(f => f.seq), cine = m.cine; let x = (a.x + b.x) / 2, z = clamp(1.27 - (d - 230) / 1900, 1, 1.27), r = 0, y = Math.min(0, Math.min(a.y, b.y) + 130) * .6, time = 17, tz = 0, bars = 0, name = 'play';
    this.lead += ((a.vx + b.vx) * 3.2 - this.lead) * .06; if (!off) x += clamp(this.lead, -70, 70);
    const hot = Math.max(a.combo, b.combo); if (full && hot > 3) z = Math.min(1.36, z + Math.min(.09, (hot - 3) * .014)); // lean in on a long string
    if (!off && cine) {
      const w = cine.who, S = shot(w.c.shots || ULT[w.c.lens || w.id] || ULT.inferno, 84 - cine.t), k = full ? 1 : .4; name = 'ult'; x = w.x + w.dir * S[2]; y = S[3] * k; z = 1.12 + (S[0] - 1.12) * k; r = S[1] * w.dir * (full ? 1 : 0); time = cine.len < 60 ? 9 : 13; bars = 1;
      if (cine.t < 14) { const u = soft(1 - cine.t / 14); x = mixn(x, (a.x + b.x) / 2, u * .7); z = mixn(z, clamp(this.fit(a.x, b.x), 1, 1.2), u); r *= 1 - u; } // hand the frame back before the strike
    } else if (!off && fin) { const e = m.foe(fin), n = fin.seq.i; name = 'fin'; x = e.x * .65 + fin.x * .35; z = Math.min(this.fit(a.x, b.x, 150), (full ? 1.34 : 1.2) + fin.seq.t * .0012); y = Math.min(0, Math.min(e.y, fin.y) + 80) * .75; r = full ? (n % 2 ? 1 : -1) * .012 : 0; time = 11; bars = .7; }
    else if (!off && this.hold && m.phase === 'fight') { name = 'domain'; z = clamp(this.fit(a.x, b.x, 210), 1, 1.16); time = 14; }
    else if (m.phase === 'ko' && m.how === 'ko' && !off) {
      const l = m.foe(m.winner || a), w = m.winner, u = m.pt; name = 'ko'; if (u < 74) { x = l.x * .72 + w.x * .28; y = Math.min(0, l.y + 40) * .6; z = full ? 1.4 + Math.min(.16, u * .0035) : 1.2; z = Math.min(z, this.fit(a.x, b.x, 130)); r = full ? w.dir * .026 : 0; time = 12; } else { z = 1.16; time = 24; } bars = m.over ? 1 : .5;
    } else if (m.phase === 'win' && m.winner) { const w = m.winner; name = 'win'; bars = m.over ? 1 : 0; x = w.x + w.dir * (full ? 80 : 30); z = off ? 1.1 : full ? 1.34 + Math.min(.12, m.pt * .0011) : 1.22; y = full ? -16 : 0; r = full ? -.01 * w.dir : 0; time = 30; if (off) { x = (a.x + b.x) / 2; } }
    else if (m.phase === 'intro' && !off) {
      const q = m.f.find(f => f.scene && f.scene.t >= 0 && f.scene.t < f.scene.S.len - 6), both = m.f.every(f => f.scene && f.scene.t >= 0); bars = 1;
      if (q && !both && m.introLen > 100) { name = 'enter'; const u = q.scene.t / q.scene.S.len; x = q.scene.x + q.dir * mixn(120, 40, soft(u)); z = full ? mixn(1.2, 1.42, soft(u)) : 1.2; y = q.y < -260 ? -40 : -6; r = full ? q.dir * mixn(.012, -.008, u) : 0; time = 20; } else { name = 'versus'; z = 1.1; y = 0; time = 22; }
    } else if (m.phase === 'ready') { z = Math.min(z, 1.2); time = 22; }
    if (free && name === 'play') { // spectator: slow arcs, closer in, tilting gently with the flow of the fight
      const s = Math.sin(this.t * .0052), c = Math.cos(this.t * .0037); name = 'free'; z = Math.min(this.fit(a.x, b.x, 175), 1.34 + s * .08); x += c * 26; r = s * .012 + clamp(this.lead, -60, 60) * .00012; y += -8 + c * 6; time = 26;
    }
    if (name === 'ko' && m.winner) { const w = m.winner.x, h = Math.max(0, this.VW / 2 / z - 130); x = clamp(x, w - h, w + h); } // the winner stays in the picture
    if (this.booth) { const B = this.booth, A = B.act, V = this.VW; if (!A?.wide) { const d0 = Math.abs(a.x - b.x), show = A && !['moves'].includes(A.kind); z = show ? Math.min(1.5, V * .5 / (d0 + 260)) : A ? 1.45 : B.z; x = (show ? (a.x + b.x) / 2 : a.x) + (.5 - B.at) * V / z; y = show ? Math.min(0, Math.min(a.y, b.y) + 100) * .5 : A ? Math.min(0, a.y * .4) : 14; r = 0; time = 13; bars = 0; } else if (name === 'play') { z = 1.5; x = a.x; y = 0; time = 16; } }
    this.name = name; if (off) { r = 0; bars = 0; if (m.phase === 'intro') y = 0; }
    const lim = this.booth ? 1200 : Math.max(0, 480 + (z - 1) * 420); x = clamp(x, -lim, lim); chase(this, 'x', x, time); chase(this, 'z', z, z < this.z ? time * 1.35 : time); chase(this, 'y', y, 14); chase(this, 'r', r, 18); this.kick *= .86; this.bars += (bars - this.bars) * .14; if (this.bars < .004) this.bars = 0;
  }
  /** Position for this display frame, between the last two steps. */
  at(u) { const p = this.p; return p ? { x: p[0] + (this.x - p[0]) * u, y: p[1] + (this.y - p[1]) * u, z: p[2] + (this.z - p[2]) * u + this.kick, r: p[3] + (this.r - p[3]) * u } : { x: this.x, y: this.y, z: this.z + this.kick, r: this.r }; }
  punch(v) { this.kick = Math.max(this.kick, v); }
}

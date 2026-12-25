// One fighter: input buffering, move graph, physics, and the body that performs it all.
// No drawing and no DOM, so the same code runs in the tests.
import { CHARS } from './characters.js';
import { REACT, BODY, LEN, ROT, YAW, sample, timeline, mixPose } from './poses.js';
import { LOCO } from './choreo.js';
import { WALL, measure, contact } from './spacing.js';
import { perform } from './scenes.js';
import { sharpen } from './edge.js';
export const GRAV = 1;
const BUTTONS = ['light', 'heavy', 'special', 'ult', 'dash', 'up'], RANK = { light: 1, air: 1, heavy: 2, launch: 2, special: 3, cine: 9 }, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tmp = new Float32Array(LEN); let uid = 1;

export class Fighter {
  constructor(id, side, skin = 0, rand = Math.random, edge = null) {
    this.rand = rand;
    Object.assign(this, { id, side, skin, c: edge ? sharpen(CHARS[id], edge) : CHARS[id], L: LOCO[id], energy: 0, wins: 0, atkId: 0 }); this.eMax = this.c.emax || 300; this.sMax = this.c.smax || 100; // made fighters may carry more or less than the six
    [this.color, this.light] = this.c.skins[skin] || this.c.skins[0]; this.tint = this.c.tints?.[skin] || this.c.tints?.[0] || [this.color, this.light]; // the colour of its power, when that is not the colour of the body
    for (const k of ['pose', 'prev', 'core', 'pv', 'tgt', 'from']) this[k] = new Float32Array(LEN);
    this.ex = [50, 50, 220, 0]; this.ft = [0, 1].map(() => ({ x: 0, y: 0, px: 0, py: 0, t: -1, d: 8, ax: 0, h: 12, on: true, free: 9 }));
    this.reset();
  }
  reset(hp = 1) {
    Object.assign(this, {
      x: this.side ? 230 : -230, y: 0, vx: 0, vy: 0, dir: this.side ? -1 : 1, state: 'free', t: 0, mv: null, mt: 0, mvKey: '', connected: '', hitSet: new Set(), used: new Set(),
      maxHp: this.c.hp, hp: this.c.hp * hp, ghost: this.c.hp * hp, stamina: this.sMax, regen: 0, cd: 0, buff: 0, chill: 0, inv: 0, flash: 0, hidden: 0, guarding: false, exit: 0,
      combo: 0, comboDmg: 0, juggle: 0, airJumps: 0, airAtk: 0, hang: 0, bounced: 0, walled: 0, bnc: 0, wb: 0, chase: 0, phase: 0, run: 0, buf: {}, ord: {}, mod: {}, armorLeft: 0, landT: 0, rx: 'head', rxP: 1, spin: 0, stun: 0, chain: [], chainT: 0,
      animT: this.rand() * 100, idleT: this.rand() * 120, scene: null, sink: 0, pivot: 0, flip: 0, brake: 0, fidN: 0, sw: 0, swv: 0, sq: 0, sqv: 0, lvx: 0, snapT: 0, ease: 0, seq: null, warp: 0, rotT: 0, face0: 'back', stomp: 0, fall: 0, lean: 0, gift: 0, gifted: 0, dizzy: false, atk: null, keys: null, anim0: 0
    });
    this.px = this.x; this.py = this.y; this.snap(this.L.idle);
  }
  /** Put the body straight into a pose, feet included. */
  snap(p) { this.core.set(p); this.pose.set(p); this.prev.set(p); this.pv.fill(0); for (const i of [0, 1]) { const f = this.ft[i], [x, y] = this.footAt(i, p); Object.assign(f, { x, y, px: x, py: y, t: -1, on: true, free: 9 }); } measure(this); }
  /** Stand somewhere quietly, for portraits and the select screen. */
  stand(x, dir = 1, p = this.L.idle) { this.x = this.px = x; this.dir = dir; this.y = this.py = 0; this.snap(p); return this; }
  get grounded() { return this.y >= 0; }
  get busy() { return this.state !== 'free' || !!this.mv; }
  get helpless() { return this.state === 'hurt' || this.state === 'launched' || this.state === 'frozen' || this.state === 'locked'; }

  step(inp, m) {
    const foe = m.foe(this); this.t++; this.animT++;
    if (this.cd > 0) this.cd--; if (this.buff > 0) this.buff--; if (this.chill > 0) this.chill--; if (this.inv > 0) this.inv--; if (this.hidden > 0) this.hidden--; if (this.flash > 0) this.flash--; if (this.landT > 0) this.landT--; if (this.hang > 0) this.hang--; if (this.ease > 0) this.ease--; if (this.pivot > 0) this.pivot--; if (this.flip > 0) this.flip--; if (this.lean > 0) this.lean--;
    if (this.regen > 0) this.regen--; else if (!this.guarding) this.stamina = Math.min(this.sMax, this.stamina + (this.c.regen || .55));
    this.press(inp, this.mv || this.helpless ? 16 : 9);
    const slow = this.chill > 0 ? .55 : 1, fast = this.buff > 0 ? 1.14 : 1; this.guarding = false;
    if (this.state === 'hurt' || this.state === 'launched') if (this.buf.dash > 0 && this.energy >= 200 && foe.combo > 2 && foe.mv?.kind !== 'cine') m.breaker(this, foe);
    switch (this.state) {
      case 'free': this.free(inp, foe, m, slow * fast); break;
      case 'pre': this.vx *= .8; if (this.t >= (this.chase ? 2 : 3)) this.leap(this.jx, m); break;
      case 'dash': {
        const n = this.t, fwd = this.dashDir === this.dir; this.vx = this.dashDir * this.c.dash * (fwd ? 1 : .94) * (n < 9 ? 1 : 1 - (n - 9) / 11) * (slow + 1) / 2;
        if (n > 4 && fwd && this.act(inp, m)) break; if (n > 7 && this.use('up')) { this.crouch(this.dashDir, m); break; }
        if (n >= 15) { this.state = 'free'; const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); this.run = fwd && ax === this.dir ? 1 : 0; } break;
      }
      case 'hurt': case 'block': this.vx *= .87; if (this.state === 'block') this.guarding = !!inp.down || this.t < 6; if (this.t >= this.stun) { this.state = 'free'; this.ease = 16; this.juggle = 0; } break;
      case 'launched': if (this.grounded && this.vy >= 0 && this.t > 2) this.impact(m); break;
      case 'down': this.vx *= .86; this.inv = 2; if (this.hp > 0 && m.phase === 'fight') { const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); if (this.t > 12 && ax) { this.state = 'roll'; this.t = 0; this.dashDir = ax; m.emit('dash', this); } else if (this.t > 26) { this.state = 'rise'; this.t = 0; } } break;
      case 'roll': this.inv = 3; this.vx = this.dashDir * 11.5 * (1 - this.t / 24); if (this.t >= 20) { this.state = 'free'; this.ease = 14; this.juggle = 0; } break;
      case 'rise': this.vx = 0; this.inv = 8; if (this.t > 13) { this.state = 'free'; this.ease = 14; this.juggle = 0; } break;
      case 'frozen': this.vx = 0; if (this.t >= this.stun) { this.state = 'free'; m.emit('shatter', this); } break;
      case 'locked': this.vx *= .8; this.y += ((this.ly || 0) - this.y) * .22; if (this.y > -.5) this.y = 0; this.vy = 0; if (this.t >= this.stun) { this.state = 'launched'; this.y = Math.min(this.y, -1); } break;
      default: this.vx *= .8;
    }
    if (this.mv) this.runMove(inp, foe, m);
    if (this.mv?.kind === 'cine' && this.seq) return;
    this.x += this.vx;
    if (this.state !== 'locked' && (this.y < 0 || this.vy < 0)) {
      this.y += this.vy; this.vy += GRAV * (this.state === 'launched' ? .92 + Math.min(.4, this.juggle * .035) : 1) * (this.hang > 0 ? .42 : 1);
      if (this.y >= 0) {
        const v = this.vy; this.y = 0; this.vy = 0; if (this.state === 'launched') this.impactV = v; else { this.airJumps = this.airAtk = this.chase = 0; if (this.state === 'free') { m.emit('land', this, v > 16 ? 1.2 : .7); this.sqv -= Math.min(9, v * .42); this.landT = 7; if (this.mv?.kind === 'air') { this.landT = this.mvKey === 'ah' && !this.connected ? 15 : 9; this.finish(); } } }
      }
    }
    if (this.state === 'launched' && Math.abs(this.x) >= WALL - 1 && Math.abs(this.vx) > 8 && this.wb && !this.walled) { this.walled = 1; this.wb = 0; const s = Math.sign(this.x); this.vx = -s * 6.5; this.vy = Math.min(this.vy, -11); this.spin = s * this.dir * .1; m.emit('wall', this, s); m.stop = Math.max(m.stop, 5); }
    this.x = clamp(this.x, -WALL, WALL);
  }
  press(inp, life, held = false) { for (const b of BUTTONS) { if (inp[b]) { this.buf[b] = life; this.ord[b] = uid++; this.mod[b] = !!inp.down; } else if (!held && this.buf[b] > 0) this.buf[b]--; } }
  /** Move somewhere else at once, taking feet and cloth along. */
  place(x, y, dir) { x = clamp(x, -WALL, WALL); const d = x - this.x, e = y - this.y; this.x = x; this.px += d; this.y = y; this.py += e; this.warp += d; for (const f of this.ft) { f.x += d; f.px += d; f.ax += d; } if (dir) this.turn(dir); }
  use(b) { if (this.buf[b] > 0) { this.buf[b] = 0; return true; } return false; }
  /** A launched body meets the floor: bounce once if the hit asked for it, otherwise stay down. */
  impact(m) {
    if (this.bnc && !this.bounced && this.hp > 0) { this.bounced = 1; this.bnc = 0; this.vy = -13; this.y = -.01; this.vx *= .7; this.t = 0; m.emit('bounce', this); return; }
    this.state = 'down'; this.t = 0; this.vx *= .5; m.emit('land', this, 1.6); const r = this.core[ROT], n = Math.round(r / TAU) * TAU; for (const p of [this.core, this.pose, this.prev]) p[ROT] -= n; this.face0 = this.core[ROT] > 0 ? 'front' : 'back'; this.sqv -= 4;
  }
  /** Turn round on the spot: the body swings through a half turn instead of mirroring in one frame. */
  about(d) { this.turn(d); this.pivot = 12; for (const p of [this.core, this.pose, this.prev]) p[YAW] += .5; }
  turn(d) { if (d === this.dir) return; this.dir = d; const [a, b] = this.ft; this.ft = [b, a]; }

  free(inp, foe, m, k) {
    if (this.mv) return; const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (this.grounded) { const d = foe.x >= this.x ? 1 : -1; if (d !== this.dir) this.about(d); if (this.used.size && !this.combo) this.used.clear(); }
    if (this.landT > 8 && this.grounded) { this.vx *= .7; return; }
    if (this.act(inp, m)) return;
    if (this.grounded) {
      if (this.use('dash') && this.dash(ax || this.dir, m)) return; if (this.use('up')) { this.crouch(ax, m); return; }
      this.guarding = !!inp.down; if (ax !== this.dir || this.guarding) { if (this.run && this.vx * this.dir > 6) { this.brake = 11; m.emit('skid', this); } this.run = 0; } if (this.brake > 0) this.brake--;
      const goal = this.guarding ? 0 : ax * this.c.walk * k * (this.run ? 1.75 : ax === this.dir ? 1 : .86); this.vx += (goal - this.vx) * (this.guarding ? .3 : this.run ? .2 : .26);
      this.phase += this.vx * this.dir * .0275 / this.c.scale;
    } else { this.run = 0; this.vx = clamp(this.vx + ax * .36, -9, 9); if (this.airJumps < this.c.airJumps && this.use('up')) { this.airJumps++; this.leap(ax, m); } }
  }
  crouch(ax, m) { this.state = 'pre'; this.t = 0; this.jx = ax; this.mv = null; this.guarding = false; }
  leap(ax, m) {
    const run = this.run; this.state = 'free'; this.run = 0; this.mv = null; const f = m.foe(this);
    if (this.chase) { const d = contact(this, this.c.moves.a1, 0, f), n = 11; this.vy = clamp((f.y - this.y) / n - 7.5, -24, -13); this.vx = clamp((f.x + f.vx * n * .8 - this.dir * d - this.x) / n, -14, 16); m.emit('jump', this, 1); }
    else { this.vy = -this.c.jump * (this.grounded ? 1 : .84); this.flip = this.grounded ? 0 : 22; this.vx = ax * this.c.walk * (run ? 1.75 : 1.3); m.emit('jump', this); }
    if (this.grounded) this.y = -.01;
  }
  dash(d, m) {
    if (this.stamina < 20) { m.emit('deny', this); return false; } this.stamina -= 20; this.regen = 32; this.state = 'dash'; this.t = 0; this.dashDir = d; this.mv = null; if (d !== this.dir) this.inv = Math.max(this.inv, 9); m.emit('dash', this); return true;
  }
  /** Which move a buffered button means right now. '' = keep waiting, null = refused. */
  pick(b, m) {
    const M = this.c.moves, cur = this.mv, n = cur?.n || {}, down = this.mod[b], hit = this.connected === 'hit', rank = cur ? RANK[cur.kind] : 0, fresh = k => (k && M[k] && !(cur && this.used.has(k)) ? k : '');
    if (!this.grounded) { if (cur && cur.kind !== 'air') return ''; if (b === 'light') return cur ? fresh(n.l) : this.airAtk < 4 ? 'a1' : ''; if (b === 'heavy') return cur ? fresh(n.h) : this.airAtk < 4 ? 'ah' : ''; return ''; }
    if (cur?.kind === 'air') return '';
    if (b === 'ult') { if (cur?.ult || cur?.fin) return ''; if (hit && this.combo >= 3 && !(down && this.energy >= 300)) return this.energy >= 100 && !this.used.has('fin') ? 'fin' : null; if (this.energy >= 300 && (!cur || rank < 4)) return 'ult'; return cur ? '' : null; }
    if (b === 'special') { if (rank > 2) return ''; const k = down ? 's2' : 's1'; return (down ? this.energy >= 100 : this.cd <= 0) ? k : null; }
    if (b === 'heavy') { if (rank > 2) return ''; if (!cur) return down ? 'dh' : this.state === 'dash' || this.run ? (M.dah ? 'dah' : 'h') : 'h'; if (down) return hit && cur.kind !== 'launch' ? fresh('dh') : ''; return fresh(n.h); }
    if (b === 'light') { if (rank > 2) return ''; if (!cur) return this.state === 'dash' || this.run ? 'da' : 'l1'; return fresh(n.l); }
    return '';
  }
  /** Try to act on the freshest buffered button, honouring the cancel window of the running move. */
  act(inp, m) {
    const cur = this.mv;
    if (cur) {
      if (cur.kind === 'cine') return false; const open = this.mt >= cur.hits.at(-1) + (cur.cx ?? 4), whiff = !this.connected && cur.kind !== 'light' && cur.kind !== 'air'; if (!open || whiff || (!this.connected && this.mt < cur.hits.at(-1) + cur.a + 3)) return false;
      if (this.connected === 'hit' && (cur.kind === 'launch' || cur.jc) && this.buf.up > 0) { this.buf.up = 0; this.chase = 1; this.crouch(this.dir, m); return true; }
      if (this.connected && RANK[cur.kind] === 2 && this.grounded && this.buf.dash > 0 && this.stamina >= 20) { this.buf.dash = 0; return this.dash(this.dir, m); }
    }
    const q = this.buf; if (!(q.ult > 0 || q.special > 0 || q.heavy > 0 || q.light > 0)) return false;
    const list = ['ult', 'special', 'heavy', 'light'].filter(b => this.buf[b] > 0).sort((a, b) => this.ord[b] - this.ord[a]);
    for (const b of list) { const k = this.pick(b, m); if (k === null) { this.buf[b] = 0; m.emit('deny', this); } else if (k) { this.buf[b] = 0; if (!this.grounded) this.airAtk++; return this.start(k, m); } }
    return false;
  }
  start(key, m) {
    const mv = this.c.moves[key]; if (mv.cost) this.energy = Math.max(0, this.energy - mv.cost); if (mv.cd) this.cd = mv.cd; if (mv.sta) { this.stamina = Math.max(0, this.stamina - mv.sta); this.regen = Math.max(this.regen, 20); }
    if (this.grounded) this.turn(m.foe(this).x >= this.x ? 1 : -1); this.carry = this.state === 'dash' || this.run ? this.vx : 0; this.run = 0;
    this.state = 'free'; this.mv = mv; this.mvKey = key; this.mt = 0; this.connected = ''; this.hitSet = new Set(); this.guarding = false; this.armorLeft = mv.armor || 0; this.atkId = uid++; this.budget = mv.step ?? 70; this.landT = 0; this.used.add(key);
    this.setAnim(mv.anim, mv.hits, mv.a, mv.r); m.emit('move', this, key, mv); if (key === 'fin') m.finisher(this); else if (mv.ult) m.cinematic(this, mv); return true;
  }
  /** Begin an animation from wherever the body is now. Whole turns are dropped so nothing unwinds. */
  setAnim(anim, hits, a, r) {
    const n = Math.round(this.core[ROT] / TAU) * TAU, y = Math.round(this.core[YAW]); for (const p of [this.core, this.pose, this.prev]) { p[ROT] -= n; p[YAW] -= y; }
    this.from = new Float32Array(this.core); this.atk = anim; this.keys = timeline(anim, this.from, hits, a, r); this.anim0 = this.mt; this.ahits = hits; this.animA = a;
  }
  get limb() { const l = this.atk?.limb; if (!Array.isArray(l)) return l; const t = this.mt - this.anim0; let i = 0; while (i < this.ahits.length - 1 && t > this.ahits[i] + this.animA) i++; return l[Math.min(i, l.length - 1)]; }
  /** Step in, or shift weight back, so that the strike lands at arm's length instead of inside the rival. */
  drive(foe, mv, n) {
    const i = mv.hits.findIndex(h => h >= n); if (mv.vel || !mv.box || i < 0 || mv.free) return false; const left = mv.hits[i] - n + 1, d = (foe.x + foe.vx * Math.min(left, 5) * .7 - this.x) * this.dir, want = contact(this, mv, i, foe);
    let need = d - want; if (d < -20 || need > this.budget + 70 || foe.state === 'down') need = Math.min(this.budget, 34); const v = clamp(need / left, -8, this.budget > 0 ? 18 : 3) * (this.chill > 0 ? .7 : 1); this.budget -= Math.abs(v);
    this.vx = this.dir * v; if (!this.grounded && foe.y < 0 && this.chain.length) this.vy += clamp((foe.y - this.y + 6) / left - this.vy, -3.2, 3.2); return true;
  }
  runMove(inp, foe, m) {
    const mv = this.mv, n = ++this.mt; if (mv.kind === 'cine') { m.beat(this, foe); return; }
    if (mv.on) for (const [f, fn] of mv.on) if (f === n) { fn(this, m); if (this.mv !== mv) return; }
    if (mv.inv && n >= mv.inv[0] && n <= mv.inv[1]) this.inv = Math.max(this.inv, 1); if (mv.hop && n === mv.hop[0]) { this.vy = mv.hop[1]; this.y = Math.min(this.y, -.01); }
    let driven = false; if (mv.vel) for (const [s, e, v, w] of mv.vel) if (n >= s && n <= e) { this.vx = mv.aim && v > 0 ? clamp((foe.x + foe.vx * 3 - this.dir * 18 - this.x) / 5, -15, 15) : this.dir * v * (this.chill > 0 ? .7 : 1); if (w !== undefined) { this.vy = w; if (w < 0) this.y = Math.min(this.y, -.01); } driven = true; }
    if (!driven && !this.drive(foe, mv, n) && this.grounded) this.vx *= .72; if (mv.pass && n === mv.pass[1] + 1) this.exit = 16;
    if (mv.dmg && mv.box) mv.hits.forEach((h, i) => {
      if (n < h || n >= h + (mv.hits.length > 1 ? Math.min(mv.a, 3) : mv.a) || this.hitSet.has(i) || this.mv !== mv || !m.touch(this, foe, mv.box[Math.min(i, mv.box.length - 1)])) return;
      const res = m.strike(this, foe, i === mv.hits.length - 1 && mv.last ? { ...mv, ...mv.last } : mv, this.x, { i });
      if (res) { this.hitSet.add(i); this.connected = res; if (!this.grounded && res === 'hit' && mv.kind === 'air') { this.vy = this.mvKey === 'ah' ? Math.max(this.vy, 4) : -4.4; this.hang = this.mvKey === 'ah' ? 0 : 16; } if (mv.vel && !mv.pass && res !== 'hit') this.vx = -this.dir * 4; if (mv.lock && res === 'hit') m.finisher(this, 'cuts'); }
    });
    if (this.mv !== mv) return; if (this.act(inp, m)) return;
    if (n >= mv.hits.at(-1) + mv.a + mv.r && (this.grounded || mv.kind === 'air')) this.finish();
  }
  finish() { this.mv = null; this.ease = 20; if (this.grounded) this.vx *= .4; }
  interrupt() { this.mv = null; this.seq = null; this.connected = ''; this.run = 0; this.hidden = 0; }

  // ---- the body ----
  animate() { this.prev.set(this.pose); this.px = this.x; this.py = this.y; for (const f of this.ft) { f.px = f.x; f.py = f.y; } }
  footAt(i, p) { const s = this.c.scale, c = Math.cos(p[YAW] * TAU) * this.dir, cr = Math.cos(p[ROT]), sr = Math.sin(p[ROT]), rx = p[8 + i * 2] - p[0], ry = p[9 + i * 2] - p[1]; return [this.x + (p[0] + rx * cr + ry * sr) * s * c, this.y - (p[1] - rx * sr + ry * cr) * s]; }
  pickPose(m) {
    const T = this.tgt, L = this.L, A = this.animT, sp = this.vx * this.dir; let k = .2, d = .6, plant = this.grounded; const use = (p, kk = k, dd = d) => { T.set(p); k = kk; d = dd; };
    if (this.scene) { perform(this, T); k = .52; d = .3; if (this.y < 0 || T[9] > 4 && T[11] > 4) plant = false; }
    else if (m.phase === 'win' && m.winner && this.grounded && !this.mv && this.state === 'free') { if (m.winner === this) mixPose(T, L.win[0], L.win[1], .5 - .5 * Math.cos(A * .07)); else { T.set(BODY.kneel); T[2] += Math.sin(A * .09) * .05; T[5] += Math.sin(A * .09) * 3; } k = .08; d = .68; }
    else if (this.state === 'free' && this.mv) { { sample(this.keys, this.mt - this.anim0, this.limb, T); k = .78; d = .1; } }
    else switch (this.state) {
      case 'pre': use(L.pre, .45, .3); break; case 'dash': use(this.dashDir === this.dir ? L.dash : L.back, .34, .35); plant = false; break;
      case 'hurt': if (this.dizzy) { use(BODY.dizzy, .1, .6); T[0] += Math.sin(A * .12) * 9; T[2] += Math.sin(A * .12 + .6) * .14; } else this.react(T, L); if (!this.dizzy) { k = this.snapT ? .8 : .3; d = this.snapT ? 0 : .5; } break;
      case 'block': use(L.guard, .4, .42); if (this.t < 8) { const q = 1 - this.t / 8; T[0] -= 14 * q; T[1] -= 8 * q; T[2] -= .2 * q; } break;
      case 'launched': { use(this.spin < 0 ? BODY.limp : BODY.limpF, this.snapT ? .6 : .13, .6); this.rotT += this.spin; if (this.vy > 3 && !this.bnc) { const n = Math.round((this.rotT + this.spin * 5) / TAU) * TAU, a = n + 1.52, b = n - 1.52, q = Math.abs(a - this.rotT) < Math.abs(b - this.rotT) ? a : b; this.spin += ((q - this.rotT) * .13 - this.spin) * .35; } T[ROT] = this.rotT; T[8] += Math.sin(A * .3) * 8; T[10] -= Math.sin(A * .3 + 1) * 8; plant = false; break; }
      case 'down': use(BODY[this.face0 || 'back'], .32, .34); plant = false; break; case 'rise': use(L.rise || BODY.rise, .26, .46); break; case 'roll': use(BODY.roll, .4, .3); T[ROT] = this.dashDir * this.dir * this.t / 20 * TAU; plant = false; break;
      case 'frozen': use(BODY.frozen, .5, 0); break; case 'locked': this.react(T, L); k = this.snapT ? .8 : .28; d = this.snapT ? 0 : .5; if (this.y < -8) { T[ROT] = -.35 + Math.sin(A * .1) * .1; plant = false; } break;
      default: if (this.lean > 0 && this.grounded) { use(L.back, .5, .3); T[0] -= 10; T[2] -= .3; T[3] += .2; } else if (!this.grounded && this.flip > 0) { const u = 1 - this.flip / 22, e = u * u * (3 - 2 * u); mixPose(T, L.up, BODY.flip, Math.sin(Math.PI * Math.min(1, u * 1.15))); T[ROT] = e * TAU; k = .62; d = .2; plant = false; } else if (!this.grounded) { const u = clamp((this.vy + 7) / 14, 0, 1); mixPose(T, L.up, L.fall, u); k = .2; d = .55; plant = false; T[2] += sp * .012; } else if (this.landT > 0) use(L.land, .3, .5); else if (this.guarding) use(L.guard, .3, .5); else plant = this.stance(T, L, A, sp) && plant; if (this.ease > 0) { k = .13; d = .66; }
    }
    if (this.snapT > 0) this.snapT--;
    if (this.state !== 'launched' && !this.mv && this.state !== 'roll' && !this.scene && this.flip <= 0) { for (const c of [ROT, YAW]) { const u = c === ROT ? TAU : 1, n = Math.round((this.core[c] - T[c]) / u) * u; if (n) for (const p of [this.core, this.pose, this.prev]) p[c] -= n; } }
    for (let i = 0; i < LEN; i++) { this.pv[i] = this.pv[i] * d + (T[i] - this.core[i]) * k; this.core[i] += this.pv[i]; }
    // momentum: the torso trails behind changes of speed, and landings travel up through the knees
    const acc = this.vx - this.lvx; this.lvx = this.vx; this.swv = this.swv * .76 + (clamp(-acc * this.dir * .05, -.3, .3) - this.sw) * .16; this.sw += this.swv; this.sqv = this.sqv * .7 - this.sq * .2; this.sq = clamp(this.sq + this.sqv, -34, 14);
    this.pose.set(this.core); if (this.state !== 'down' && this.state !== 'roll') { this.pose[2] += this.sw * (this.mv ? .35 : 1); this.pose[3] -= this.sw * .5; this.pose[1] = Math.max(16, this.pose[1] + this.sq); }
    this.feet(T, plant && Math.abs(this.core[ROT]) < .6); measure(this);
  }
  /** Reaction to a hit: struck pose, sag, then gather back towards the stance before control returns. */
  react(T, L) { const [a, b] = REACT[this.rx] || REACT.head, t = this.t, n = this.stun || 20, P = .55 + .45 * this.rxP; if (t < 4) T.set(a); else mixPose(T, a, b, Math.min(1, (t - 4) / 9)); const out = clamp((t - n + 9) / 9, 0, .85), u = P * (1 - out); for (let i = 0; i < LEN; i++) if (i !== YAW) T[i] = L.idle[i] + (T[i] - L.idle[i]) * u; }
  /** Neutral: breathing, weight shifts, fidgets, walking and running. Returns false when the feet cycle freely. */
  stance(T, L, A, sp) {
    T.set(L.idle); const id = this.c.gait || this.id, b = Math.sin(A * .072), moving = Math.abs(sp) > .7; T[1] += b * 2.2; T[2] += b * .025; T[5] += b * 3; T[7] += Math.sin(A * .072 + 1) * 3; this.idleT = moving ? 0 : this.idleT + 1;
    const wait = this.c.fidget ? 190 / this.c.fidget : 190; if (this.idleT > wait) { const t = this.idleT - wait, F = L.fid[this.fidN % L.fid.length], w = clamp(t / 16, 0, 1) * clamp((78 - t) / 20, 0, 1), e = w * w * (3 - 2 * w); for (let i = 0; i < LEN; i++) T[i] += (F[i] - T[i]) * e; if (id === 'frost' && this.fidN % 2 === 0) T[YAW] = clamp(t / 60, 0, 1) ** 2 * (3 - 2 * clamp(t / 60, 0, 1)); if (t > 78) { this.idleT = this.rand() * 90; this.fidN++; } }
    if (this.run && sp > 2) { const s = Math.sin(this.phase), c = Math.cos(this.phase), R = L.run; for (let i = 0; i < 8; i++) T[i] = R[i]; if (this.c.hover) { T.set(R); T[1] += Math.sin(A * .14) * 6; return false; } const w = id === 'titan' ? .8 : 1; T[1] += Math.abs(c) * 9 - 4; T[4] -= s * 34 * w; T[6] += s * 34 * w; T[8] = 10 + s * 62 * w; T[9] = Math.max(0, c) * 40; T[10] = 10 - s * 62 * w; T[11] = Math.max(0, -c) * 40; return false; }
    // Nearly beaten: the guard drops, the breathing gets heavy. Watching a rival overhead tips the head back.
    const worn = clamp((.3 - this.hp / this.maxHp) / .14, 0, 1), up = clamp(-(this.above || 0) / 260, 0, 1); T[3] -= up * .42; T[2] -= up * .06;
    if (worn) { const h = Math.sin(A * .15); T[1] -= worn * (7 - h * 3); T[2] += worn * (.15 + h * .06); T[3] += worn * (.2 - h * .08); T[5] -= worn * (20 - h * 5); T[7] -= worn * (14 - h * 5); T[4] -= worn * 8; }
    if (this.pivot > 0) { const q = Math.sin(Math.PI * this.pivot / 12); T[1] -= 9 * q; T[4] -= 14 * q; T[6] += 12 * q; T[2] += .08 * q; }
    if (this.brake > 0) { const q = this.brake / 11; T[0] -= 16 * q; T[1] -= 10 * q; T[2] -= .5 * q; T[4] += 20 * q; T[5] += 22 * q; T[7] += 20 * q; if (!this.c.hover) T[8] += 22 * q; }
    if (this.c.hover) { T[1] += Math.sin(A * .05) * 7; T[9] += Math.sin(A * .05) * 7; T[11] += Math.sin(A * .05 - .5) * 8; T[2] += sp * .05; T[3] -= sp * .02; T[4] -= sp * 3; T[6] -= sp * 4; T[8] -= sp * 5; T[10] -= sp * 7; return false; }
    if (moving) { const f = this.ft[0], g = this.ft[1], q = clamp((f.x - g.x) * this.dir / this.c.scale - (L.idle[8] - L.idle[10]), -70, 70); T[2] += sp * .026; T[4] -= q * .22; T[6] += q * .3; T[1] -= Math.abs(q) * .08 - (f.t >= 0 || g.t >= 0 ? 3 : 0); T[0] += sp * 1.1; }
    else if (id === 'voltage') { const h = Math.abs(Math.sin(A * .13)); T[1] += h * 7 - 3; T[4] += Math.sin(A * .26) * 5; T[6] += Math.cos(A * .26) * 4; } else if (id === 'titan') { T[0] += Math.sin(A * .035) * 5; T[5] += Math.sin(A * .05) * 4; } else if (id === 'inferno') { T[0] += Math.sin(A * .06) * 9; T[2] += Math.sin(A * .06 + .5) * .07; T[5] += Math.sin(A * .12) * 9; T[7] += Math.cos(A * .12) * 9; } else if (id === 'phantom') { T[0] += Math.sin(A * .04) * 5; T[4] += Math.sin(A * .08) * 6; T[7] += Math.cos(A * .08) * 8; } else { T[4] += Math.sin(A * .05) * 5; T[5] += Math.cos(A * .05) * 8; T[2] += Math.sin(A * .035) * .03; }
    return true;
  }
  /** Feet stay where they were put down. A foot only leaves the floor to take a step, or when the pose lifts it. */
  feet(T, plant) {
    const moving = !this.mv && Math.abs(this.vx) > 1, p = this.pose, s = this.c.scale, c = Math.cos(p[YAW] * TAU) * this.dir, jump = this.x - this.px, tele = Math.abs(jump) > 60, skid = this.state === 'hurt' || this.state === 'block' || this.state === 'locked', V = this.vx;
    for (const i of [0, 1]) {
      const f = this.ft[i], o = this.ft[1 - i]; if (tele) { f.x += jump; f.px += jump; f.ax += jump; }
      const ly = T[9 + i * 2]; if (!plant || ly >= 5) { const [x, y] = this.footAt(i, p), u = Math.min(1, .5 + ++f.free * .18); f.x += (x - f.x) * u; f.y += (Math.min(this.grounded ? 0 : 1e3, y) - f.y) * u; f.t = -1; f.on = false; continue; }
      const goal = this.x + T[8 + i * 2] * s * c; f.free = 0;
      if (!f.on) { f.on = true; f.t = 0; f.d = this.mv ? 3 : 5; f.ax = f.x; f.h = Math.max(0, -f.y); f.y0 = f.y; f.fall = 1; }
      if (f.t >= 0) { const u = Math.min(1, ++f.t / f.d), e = u * u * (3 - 2 * u), lead = clamp(V * f.d * .55, -34, 34); f.x = f.ax + (goal + lead - f.ax) * e; f.y = f.fall ? f.y0 * (1 - u) : -Math.sin(Math.PI * u) * f.h; if (u >= 1) { f.t = -1; f.y = 0; f.fall = 0; if (this.c.thick > 1.2 && f.big > 40) this.stomp = 1; } continue; }
      f.y = 0; const err = goal - f.x; if (skid && Math.abs(V) > 1.2) { f.x += V * .9; if (Math.abs(err) < 60) continue; }
      const th = this.mv ? 10 : Math.abs(V) > 1 ? 24 : 15; if (Math.abs(err) > th && (o.t < 0 || Math.abs(err) > th * (moving ? 1.7 : 2.6))) { f.t = 0; f.fall = 0; f.ax = f.x; f.big = Math.abs(err); f.d = this.mv ? 4 : clamp(Math.round(11 - Math.abs(V) * 1.1), 4, 10); f.h = clamp(Math.abs(err) * .26, 5, this.c.thick > 1.2 ? 26 : 20); }
    }
    // never let the hips float higher than two planted legs can reach
    if (plant) for (const i of [0, 1]) { const f = this.ft[i]; if (f.t >= 0 || !f.on) continue; const dx = (f.x - (this.x + p[0] * s * c)) / s, top = Math.sqrt(Math.max(moving ? 6400 : 900, (this.reach || 11600) - dx * dx)) + 9; if (p[1] > top) p[1] = top; if (moving && dx * this.vx < 0 && Math.abs(dx) > 60) { f.t = 0; f.fall = 0; f.ax = f.x; f.big = Math.abs(dx); f.d = 5; f.h = 18; } }
  }
}

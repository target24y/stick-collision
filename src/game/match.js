// Match rules: rounds, hit resolution, projectiles, hazards. Runs at a fixed 60 steps per second and
// reports what happened through this.events, so it can be tested without a browser.
import { Fighter } from './fighter.js';
import { MOVES, FINISH } from './choreo.js';
import { WALL, separate, contact } from './spacing.js';
import { rng } from './rng.js';
import { enlist } from './forge.js';
import { ENTER, WIN, CINE, CINE_FULL, CINE_SHORT, stage, direct, endScene } from './scenes.js';
/** Raise this whenever a rule, number or pose changes, so recordings of older versions are refused instead of drifting. */
export const RULES = 3;
const HURT = 25, TALL = 196, HELD = ['hurt', 'launched', 'frozen', 'locked'];
export class Match {
  constructor(cfg) {
    this.cfg = { rounds: 2, time: 90, mode: 'versus', ...cfg };
    this.seed = cfg.seed ?? Math.floor(Math.random() * 2147483647); this.rand = rng(this.seed);
    for (const p of [cfg.p1, cfg.p2]) if (p.spec) p.id = enlist(p.spec); // a made fighter travels with the match, so a recording never depends on the library
    this.f = [new Fighter(cfg.p1.id, 0, cfg.p1.skin, this.rand, cfg.p1.edge), new Fighter(cfg.p2.id, 1, cfg.p2.skin, this.rand, cfg.p2.edge)]; this.cined = [0, 0];
    this.events = []; this.stats = [0, 1].map(() => ({ dmg: 0, combo: 0, blocks: 0, ults: 0, perfect: 0, clutch: 0, ultKo: 0, fins: 0, slips: 0 }));
    this.round = 1; this.stop = 0; this.slow = 1; this.slowT = 0; this.cine = null; this.time = 0; this.frames = 0;
    if (cfg.hp1) this.carry = cfg.hp1; this.begin(true);
  }
  emit(...a) { this.events.push(a); }
  foe(f) { return this.f[f.side ^ 1]; }
  begin(first) {
    this.f.forEach((f, i) => f.reset(i === 0 && this.carry ? this.carry : 1)); for (const f of this.f) if (f.c.edge?.start) f.energy = Math.max(f.energy, f.eMax * f.c.edge.start);
    this.shots = []; this.pillars = []; this.zones = []; this.clock = this.cfg.time * 60; this.winner = null; this.phase = first ? 'intro' : 'ready'; this.pt = 0; this.cine = null; this.stop = 0; this.slow = 1; this.slowT = 0; this.dmgTaken = [0, 0];
    if (first) { // full: one after the other. short: both at once, joining late. off: straight to the round call.
      const mode = this.cfg.intro || 'off'; this.introLen = mode === 'full' ? 204 : mode === 'short' ? 74 : 1;
      if (mode === 'full') { stage(this.f[0], ENTER[this.f[0].id], 0); stage(this.f[1], ENTER[this.f[1].id], -74); } else if (mode === 'short') this.f.forEach(f => stage(f, ENTER[f.id], 26));
    }
    this.emit(first ? 'intro' : 'round', this.round);
  }
  /** Play scenes instead of the normal rules. Any button skips ahead. */
  playScenes() { for (const f of this.f) if (f.scene) { f.t++; f.animT++; const c = direct(f); if (c) this.emit('cue', f, c); } }
  skipped(a, b, from) { return this.pt > from && [a, b].some(i => i && (i.light || i.heavy || i.special || i.ult || i.dash || i.up)); }
  setPhase(p) { this.phase = p; this.pt = 0; }
  /** True while a scripted sequence is playing: the clock waits and nobody else can interfere. */
  get scripted() { return this.f.some(f => f.seq); }
  step(inA, inB) {
    this.frames++; this.pt++;
    const none = {}, [a, b] = this.f;
    a.animate(this); b.animate(this);
    for (const s of this.shots) { s.px = s.x; s.py = s.y; }
    let live = false; if (this.phase !== 'ko') this.slow = this.slowT > 0 ? (this.slowT-- > 8 ? .34 : .34 + (8 - this.slowT) * .08) : 1;
    if (this.phase === 'intro') { if (this.pt >= this.introLen || this.skipped(inA, inB, 8)) { this.f.forEach(f => endScene(f, true)); this.setPhase('ready'); this.emit('round', this.round); } }
    else if (this.phase === 'ready') { if (this.pt === 62) this.emit('fight'); if (this.pt > 74) this.setPhase('fight'); }
    else if (this.phase === 'fight') {
      live = true;
      if (this.cine) { a.press(inA, 9, true); b.press(inB, 9, true); const c = this.cine, w = c.who; if (!w.mv) { this.cine = w.scene = null; w.hidden = 0; return; } w.animT++; const q = direct(w); if (q) this.emit('cue', w, q); if (--c.t <= 0) { this.cine = null; w.scene = null; w.setAnim(w.mv.anim, w.mv.hits, w.mv.a, w.mv.r); w.anim0 = 0; this.emit('release', w); } else w.pickPose(this); return; }
      if (this.stop > 0) { this.stop--; for (const f of this.f) if (f.flash > 0) f.flash--; a.press(inA, 16, true); b.press(inB, 16, true); return; }
      if (this.cfg.mode !== 'training' && !this.scripted && --this.clock <= 0) this.timeout();
    } else if (this.phase === 'ko') { if (this.stop > 0) { this.stop--; return; } this.slow = this.pt < 34 ? .28 : Math.min(1, .28 + (this.pt - 34) * .05); if (this.pt > 118) { this.setPhase('win'); this.hailed = false; this.emit('win', this.winner); } }
    else if (this.phase === 'win') { if (this.pt > (this.over ? 176 : 112) || this.skipped(inA, inB, 26)) { if (this.over) { this.setPhase('done'); this.emit('done', this.winner); } else { this.round++; this.begin(false); return; } } }
    const w = this.winner; if (this.phase === 'win' && w && !this.hailed && this.pt < 90 && w.grounded && w.state === 'free' && !w.mv && Math.abs(w.vx) < 3) { this.hailed = true; stage(w, WIN[w.id]); } // a winner who was knocked down gets up first
    this.playScenes(); if (!a.scene) a.step(live ? inA : none, this); if (!b.scene) b.step(live ? inB : none, this); a.above = b.y - a.y; b.above = a.y - b.y;
    if (this.phase !== 'intro') separate(this, a, b); this.world();
    a.pickPose(this); b.pickPose(this);
    for (const f of this.f) { const v = this.foe(f); f.ghost += (f.hp - f.ghost) * (v.combo ? .012 : .07); if (f.combo && !HELD.includes(v.state) && v.state !== 'down') { this.emit('dropped', f, f.combo, f.comboDmg); f.combo = 0; f.comboDmg = 0; f.chain = []; f.used.delete('fin'); } }
    if (this.cfg.mode === 'training' && live) this.training();
  }
  training() { for (const f of this.f) { const v = this.foe(f); if (!f.combo && !v.mv && f.side === 0) { v.hp = Math.min(v.maxHp, v.hp + .8); f.energy = f.eMax; f.cd = Math.min(f.cd, 20); f.stamina = f.sMax; } if (f.side === 0) { f.hp = Math.min(f.maxHp, f.hp + .3); v.hp = Math.max(v.hp, 12); } } }
  touch(att, def, box) {
    const s = att.c.scale, dx = (def.x - att.x) * att.dir, air = def.state === 'launched', top = -def.y + (air ? def.ex[2] + 8 : TALL * def.c.scale), bot = -def.y + (air ? Math.max(0, def.ex[3] - 20) : 0), near = def.dir === -Math.sign(def.x - att.x || att.dir) ? def.ex[0] : def.ex[1], w = Math.max(HURT * def.c.scale * (air ? 1.4 : 1), near * .62); // a bowed head or a leading knee can be hit too
    const lo = -att.y + box[2] * s, hi = -att.y + box[3] * s;
    return dx > box[0] * s - w && dx < box[1] * s + w && hi > bot && lo < top;
  }
  /** Resolve one hit. Returns 'hit', 'block', 'armor' or null when it whiffs. */
  strike(att, def, sp, sx = att.x, o = {}) {
    if (def.inv > 0 || def.state === 'down' || def.state === 'rise' || def.state === 'roll' || this.phase !== 'fight') return null;
    if (def.seq || (def.state === 'locked' && !o.lock)) return null;
    if (def.c.edge?.slip && this.slip(def, att, sp, o)) return null;
    const side = (sx === def.x ? att.x : sx) > def.x ? 1 : -1, away = -side, tip = sp.tips?.[Math.min(o.i || 0, sp.tips.length - 1)];
    const hx = def.x + side * 20 * def.c.scale, hy = tip ? Math.max(def.y - 180, Math.min(def.y - 14, att.y - tip[1] * att.c.scale)) : def.y - (o.hy ?? 115) * def.c.scale;
    if (def.guarding && def.grounded && side === def.dir && (def.state === 'free' || def.state === 'block')) {
      const k = att.c.edge?.crush || 1; def.hp = Math.max(1, def.maxHp * (def.c.edge?.floor || 0), def.hp - sp.dmg * .07 * k); def.stamina -= sp.dmg * 2.5 * (sp.pierce || 1) * k; def.regen = 45; def.t = 0; def.vx = away * (3 + Math.min(12, sp.kb[0]) * .7); if (Math.abs(def.x) > WALL - 40 && att.grounded && !o.shot) att.vx += side * 7;
      def.energy = Math.min(def.eMax, def.energy + sp.dmg * (def.c.egain || 1)); this.stats[def.side].blocks++; this.stop = 4;
      if (def.stamina <= 0) { def.stamina = 40; def.state = 'hurt'; def.rx = 'lift'; def.dizzy = true; def.stun = 58; def.guarding = false; this.stop = 10; this.slowT = 14; this.emit('break', def, hx, hy); }
      else { def.state = 'block'; def.stun = Math.round(Math.min(34, sp.stun) * .5 + 4); this.emit('block', def, hx, hy, side); }
      return 'block';
    }
    if (def.mv && def.armorLeft > 0 && !sp.lock && !sp.ult) { def.armorLeft--; def.hp = Math.max(1, def.maxHp * (def.c.edge?.floor || 0), def.hp - sp.dmg * .5); def.flash = 4; this.stop = 5; this.emit('armor', def, hx, hy, side); return 'armor'; }
    if (!HELD.includes(def.state)) { att.combo = 0; att.comboDmg = 0; att.chain = []; def.juggle = 0; def.bounced = def.walled = 0; }
    if (def.state === 'launched' && ++def.juggle > 10) { def.inv = 40; return null; }
    att.combo++; const n = att.combo, buff = att.buff > 0 && !sp.fromShot ? 1.18 : 1;
    if (att.mv && !sp.fromShot && att.lastId !== att.atkId) { att.lastId = att.atkId; att.chain.push(att.mvKey); } else if (sp.fromShot && sp.key && att.chain.at(-1) !== sp.key) att.chain.push(sp.key);
    const dmg = Math.max(.5, sp.dmg * att.c.pow * buff * Math.max(sp.kind === 'cine' ? .55 : .3, 1 - .07 * (n - 1)) * (this.cfg.dmgMul?.[att.side] ?? 1));
    const wasAir = def.state === 'launched' || !def.grounded; def.interrupt(); def.dizzy = false; def.hp = Math.max(def.hp - dmg, def.maxHp * (def.c.edge?.floor || -9)); def.flash = 5; def.t = 0; def.snapT = 2; def.rx = sp.rx || 'head'; def.rxP = Math.min(1, .45 + sp.dmg / 9); this.dmgTaken[def.side] += dmg; att.comboDmg += dmg;
    const st = this.stats[att.side]; st.dmg += dmg; st.combo = Math.max(st.combo, n);
    if (!att.mv?.ult && att.mv?.kind !== 'cine') att.energy = Math.min(att.eMax, att.energy + dmg * 2.4 * (att.c.egain || 1)); def.energy = Math.min(def.eMax, def.energy + dmg * 1.7 * (def.c.egain || 1));
    if (sp.chill) def.chill = Math.max(def.chill, sp.chill);
    const [kx, ky] = sp.kb, down = ky > 0; if (!wasAir) def.turn(side);
    if (sp.freeze) { def.state = 'frozen'; def.stun = sp.freeze; def.vx = 0; def.vy = 0; this.emit('freeze', def); }
    else if (ky < 0 || wasAir || def.hp <= 0) {
      const big = !!sp.wall || def.hp <= 0; def.state = 'launched'; def.vy = def.hp <= 0 ? Math.min(ky, -11) : ky < 0 ? ky * (wasAir ? .8 : 1) : down ? ky : -6.5; def.vx = away * (kx || 1); if (def.grounded) def.y = -.01; def.stun = 999; def.rotT = def.core[12];
      def.spin = def.dir * away * (big ? .17 : down ? .1 : ky < -15 ? .045 : .03) * (n % 3 === 2 && !big ? -.6 : 1); def.bnc = sp.bounce && !def.bounced ? 1 : 0; def.wb = sp.wall && !def.walled ? 1 : 0;
    } else { def.state = 'hurt'; def.vx = away * kx; def.stun = Math.max(11, Math.round(sp.stun * Math.max(.6, 1 - .025 * (n - 1)))); }
    const power = Math.min(1, dmg / 13 + (sp.ult || sp.wall ? .25 : 0)); this.stop = o.stop ?? Math.round((sp.kind === 'light' || sp.kind === 'air' ? 3 : 5) + power * 6);
    this.emit('hit', def, hx, hy, away, power, att, sp.kind, n, sp); if (sp.quake) this.quake(sp.quake);
    if (att.buff > 0 && !sp.fromShot && (att.id === 'voltage' || att.c.arcs)) this.emit('arc', hx, hy, att);
    if (def.hp <= 0) { def.hp = 0; if (att.mv?.ult || sp.ultShot) st.ultKo = 1; if (this.phase === 'fight') this.finish(att, def, 'ko'); }
    return 'hit';
  }
  /** Somebody with an edge may turn out not to be where the blow lands. True if this one meets nothing. */
  slip(def, att, sp, o) {
    const e = def.c.edge, low = e.floor && def.hp <= def.maxHp * e.floor + .5; if (def.state === 'locked') return false;
    if (e.give && !low) { if (att.atkId !== def.gifted) { def.gifted = att.atkId; if (def.gift < 1 && this.rand() < e.give) def.gift = 1 + (this.rand() * 4 | 0); } if (def.gift > 0) { def.gift--; return false; } } // this one he lets you have
    if (def.helpless && !e.sure && !low || !low && e.slip < 1 && this.rand() >= e.slip) return false; const own = def.mv?.ult || def.mv?.kind === 'cine', near = !o.shot && att.grounded; this.stats[def.side].slips++; def.inv = Math.max(def.inv, 13);
    if (own) { this.emit('slip', def, 'through', def.x); return true; } // nothing interrupts what he has already begun
    const from = def.x, seventh = def.id === 'target'; def.interrupt(); def.state = 'free'; def.t = 0; def.dizzy = false; def.lean = 11; def.buf = {}; if (def.y < 0) def.vy = Math.min(def.vy, 2);
    if (near && seventh && this.rand() < .62) { const d = 118, s = Math.sign(att.x - def.x) || att.dir, x = Math.abs(att.x + s * d) > WALL ? att.x - s * d : att.x + s * d; def.place(x, 0, Math.sign(att.x - x) || 1); def.vx = def.vy = 0; def.exit = 8; def.lean = 0; this.emit('slip', def, 'behind', from); }
    else { def.vx = (near ? 9 : 4) * (Math.sign(def.x - att.x) || -def.dir); this.emit('slip', def, 'back', from); }
    return true;
  }
  timeout() { const [a, b] = this.f, sure = this.f.find(f => f.c.edge?.floor); if (sure) return this.finish(sure, this.foe(sure), 'time'); const ra = a.hp / a.maxHp, rb = b.hp / b.maxHp; if (Math.abs(ra - rb) < .005) this.finish(null, null, 'draw'); else this.finish(ra > rb ? a : b, ra > rb ? b : a, 'time'); }
  finish(w, l, how) {
    this.winner = w; this.how = how; this.stop = how === 'ko' ? 12 : 0; this.setPhase('ko'); this.cine = null;
    for (const f of this.f) if (f !== l && f.mv && !f.seq) f.armorLeft = 0;
    if (w) { w.wins++; const st = this.stats[w.side]; if (this.dmgTaken[w.side] < .01) st.perfect++; if (w.hp / w.maxHp < .1) st.clutch++; }
    this.over = w ? w.wins >= this.cfg.rounds : false;
    if (!w && this.round >= 5) { this.over = true; this.winner = this.f[0].wins >= this.f[1].wins ? this.f[0] : this.f[1]; }
    this.emit('ko', w, l, how, w && this.dmgTaken[w.side] < .01);
  }
  // ---- scripted finishing sequences ----
  finisher(f, name) {
    const e = this.foe(f), cuts = name === 'cuts'; if (cuts) { f.mv = { kind: 'cine', name: f.mv.name, hits: [4], a: 3, r: 24, ult: 1 }; f.mvKey = 'cuts'; } else { this.stats[f.side].fins++; this.emit('fin', f, f.mv.name); }
    f.seq = { list: FINISH[cuts ? (f.c.cuts || 'cuts') : f.id], t: 0, s0: Math.sign(f.x - e.x) || -f.dir, cuts, i: -1 }; f.hold = 0; f.vx = f.vy = 0; f.inv = 200; e.interrupt(); e.state = 'locked'; e.stun = 400; e.t = 0; e.vx = e.vy = 0; e.ly = Math.min(0, e.y); e.rx = 'gut'; e.inv = 0;
  }
  /** One frame of a finishing sequence: travel to the next beat, land it, move the rival into place. */
  beat(f, e) {
    const q = f.seq; if (!q) { f.vx *= .8; if (++f.hold >= f.mv.r && f.grounded) f.finish(); return; }
    const t = q.t++, next = q.list[q.i + 1];
    if (next && t === next.t) {
      q.i++; const [key, sd, how] = next.b, mv = f.c.moves[key]; let s = sd * q.s0; const d = contact(f, mv, 0, e) - 4; if (Math.abs(e.x + s * d) > WALL) { if (how === 'blink') s = -s; else e.vx = -s * 14; }
      q.go = { x: f.x, y: f.y, s, d, key }; if (how === 'blink') { this.emit(f.id === 'shadow' || f.c.fades ? 'vanish' : 'blink', f.x, f.y, f); f.place(e.x + s * (d + 50), next.b[3], -s); q.go.x = f.x; q.go.y = f.y; } else f.turn(-s); f.setAnim(MOVES[f.id][key], [next.s], 3, 10); this.emit('beat', f, key, mv);
    }
    const c = q.list[q.i], g = q.go; if (!c) return; const u = Math.min(1, (t - c.t + 1) / c.s), k = c.b[2] === 'dash' ? u * u : u * u * (3 - 2 * u), tx = Math.max(-WALL, Math.min(WALL, e.x + g.s * g.d));
    if (u < 1 || t - c.t < c.s) { f.x = g.x + (tx - g.x) * k; f.y = g.y + (c.b[3] - g.y) * k; }
    if (t !== c.t + c.s) return; const out = c.b[4]; e.t = 0;
    if (out) {
      const dmg = (q.cuts ? 2.3 : 9.5 / (q.list.length - 1)) * f.c.pow * Math.max(.6, 1 - .03 * f.combo); e.hp = Math.max(1, e.maxHp * (e.c.edge?.floor || 0), e.hp - dmg); e.flash = 4; e.snapT = 2; e.rx = f.c.moves[g.key].rx || 'gut'; e.rxP = 1; f.combo++; f.comboDmg += dmg; const st = this.stats[f.side]; st.dmg += dmg; st.combo = Math.max(st.combo, f.combo); this.dmgTaken[e.side] += dmg;
      e.vx = -g.s * out[0] * .2; e.ly = -out[1]; if (e.grounded && !out[1]) e.turn(g.s); this.stop = q.cuts ? 2 : 4; const y = f.y - f.c.moves[g.key].tips[0][1] * f.c.scale; this.emit('hit', e, e.x + g.s * 20, Math.max(e.y - 180, Math.min(e.y - 20, y)), -g.s, .5, f, 'cut', f.combo, f.c.moves[g.key]); return;
    }
    f.seq = null; f.inv = 10; f.hold = 0; e.state = 'hurt'; e.inv = 0; e.stun = 30; const spike = f.y < -60; this.slowT = 26;
    this.strike(f, e, { dmg: q.cuts ? 15 : 13, kb: spike ? [9, 17] : f.id === 'titan' || f.c.slams ? [19, -9] : [15, -13], stun: 40, kind: 'cine', ult: q.cuts, rx: 'gut', wall: spike ? 0 : 1, bounce: spike ? 1 : 0, tips: f.c.moves[g.key].tips, quake: 14 }, f.x, { lock: 1, stop: 12 }); this.emit('finish', f, e);
  }
  /** Spend two energy bars to burst out of a combo. */
  breaker(f, foe) { f.buf.dash = 0; f.energy -= 200; f.interrupt(); f.state = 'free'; f.inv = 34; f.ease = 20; f.juggle = 0; if (!f.grounded) { f.vy = -7; f.vx = -f.dir * 4; } foe.interrupt(); foe.state = 'hurt'; foe.rx = 'shove'; foe.rxP = 1; foe.t = 0; foe.stun = 30; foe.vx = (foe.x > f.x ? 1 : -1) * 17; if (!foe.grounded) { foe.state = 'launched'; foe.vy = -8; foe.rotT = foe.core[12]; foe.spin = -.1; } foe.turn(foe.x > f.x ? -1 : 1); this.stop = 8; this.emit('breaker', f); }
  // ---- ability toolkit used by characters.js ----
  cinematic(f, mv) { f.inv = Math.max(f.inv, 2); const n = this.cfg.cine === 'short' || this.cined[f.side]++ ? CINE_SHORT : CINE_FULL; stage(f, CINE[f.id], CINE_FULL - n); this.cine = { who: f, t: n, len: n, name: mv.name }; this.stats[f.side].ults++; this.emit('ult', f, mv.name); }
  quake(p) { this.emit('quake', p); }
  shoot(f, o) { const s = f.c.scale; this.shots.push({ key: f.mvKey, ...o, owner: f, dir: f.dir, x: f.x + f.dir * o.x * s, y: f.y + o.y * s, px: f.x + f.dir * o.x * s, py: f.y + o.y * s, vx: o.vx * f.dir, age: 0, color: f.tint[0], light: f.tint[1] }); this.emit('cast', f, o.kind); }
  pillar(f, o) { if (Math.abs(o.x) > WALL + 90) return; this.pillars.push({ key: f.mvKey, ...o, owner: f, age: 0, on: 10, color: f.tint[0], light: f.tint[1] }); }
  vanish(f, n = 8) { f.hidden = n; this.emit('vanish', f.x, f.y, f); }
  /** Reappear behind the rival at the exact range of the strike that follows. */
  behind(f) { const e = this.foe(f), d = contact(f, f.mv, 0, e) - 2; let s = Math.sign(e.x - f.x) || f.dir; if (Math.abs(e.x + s * d) > WALL) s = -s; f.place(e.x + s * d, 0, -s); f.hidden = 0; f.exit = 8; this.emit('vanish', f.x, f.y, f); }
  eclipse(f) { this.zones.push({ kind: 'eclipse', owner: f, age: 0, life: 104, x: f.x, y: f.y, color: f.color, light: f.light }); this.emit('cast', f, 'eclipse'); }
  nova(f) { this.zones.push({ kind: 'nova', owner: f, age: 0, life: 36, x: f.x, y: f.y - 100, r: 0, color: f.color, light: f.light }); this.emit('cast', f, 'nova'); this.quake(20); }
  world() {
    const live = this.phase === 'fight' && !this.scripted;
    for (const s of this.shots) {
      s.age++; if (s.tick) s.tick(s, this); s.x += s.vx; const e = this.foe(s.owner), w = HURT * e.c.scale + s.r, tall = TALL * e.c.scale;
      if (live && Math.abs(e.x - s.x) < w && e.y - tall - s.r * .5 < s.y && e.y + s.r * (s.ground ? .2 : .6) > s.y) {
        const r = this.strike(s.owner, e, { ...s, fromShot: 1, kind: 'special', ultShot: s.kind === 'zero' || !!s.big }, s.x - s.vx * 3, { shot: 1, hy: s.ground ? 40 : Math.min(150, Math.max(30, e.y - s.y)) });
        if (r) { s.dead = 1; if (s.land) s.land(s, this, r); if (s.freeze && r === 'hit') this.zones.push({ kind: 'shatter', owner: s.owner, target: e, age: 0, life: s.freeze - 4, dmg: s.shatter, x: e.x, y: e.y, color: s.color, light: s.light }); }
      }
      if (s.age > s.life || Math.abs(s.x) > WALL + 200) s.dead = 1;
      if (s.dead) this.emit('pop', s);
    }
    for (let i = 0; i < this.shots.length; i++) for (let j = i + 1; j < this.shots.length; j++) {
      const a = this.shots[i], b = this.shots[j];
      if (!a.dead && !b.dead && a.owner !== b.owner && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) { if (a.kind !== 'zero' && !a.big) { a.dead = 1; this.emit('pop', a); } if (b.kind !== 'zero' && !b.big) { b.dead = 1; this.emit('pop', b); } this.emit('clash', (a.x + b.x) / 2, (a.y + b.y) / 2); }
    }
    if (this.shots.some(s => s.dead)) this.shots = this.shots.filter(s => !s.dead);
    for (const p of this.pillars) {
      if (++p.age === p.delay) this.emit('erupt', p);
      if (live && p.age >= p.delay && p.age < p.delay + p.on && !p.hit) {
        const e = this.foe(p.owner), key = p.group;
        if (Math.abs(e.x - p.x) < p.r + HURT * e.c.scale && -e.y < p.h) {
          if (key && this.pillars.some(q => q !== p && q.owner === p.owner && q.group === key && q.hit)) continue;
          if (this.strike(p.owner, e, { ...p, fromShot: 1, kind: 'special', ultShot: p.kind === 'thunder' || p.kind === 'rock' || !!p.big }, e.x - (p.owner.x < e.x ? 1 : -1) * 10, { shot: 1 })) p.hit = 1;
        }
      }
    }
    if (this.pillars.length) this.pillars = this.pillars.filter(p => p.age < p.delay + 34);
    for (const z of this.zones) {
      z.age++; const e = this.foe(z.owner);
      if (!live) continue; if (z.run) { z.run(z, this, e); continue; }
      if (z.kind === 'eclipse' && z.age % 14 === 1) this.pillar(z.owner, { kind: 'hands', x: e.x + e.vx * 6, delay: 15, r: 54, h: 210, dmg: 7.5, stun: 30, kb: [1, -10], rx: 'lift', key: 'ult', group: 'ec' + z.age });
      else if (z.kind === 'nova') { z.r = 320 * (1 - (1 - z.age / z.life) ** 2); if (z.age % 7 === 3 && Math.abs(e.x - z.x) < z.r + 20 && -e.y < z.r) { const last = z.age > 28; this.strike(z.owner, e, { dmg: 8.5, stun: 26, kb: last ? [14, -14] : [2, 0], wall: last, rx: 'shove', kind: 'special', fromShot: 1, key: 'ult', group: 'nova', ultShot: 1 }, z.x, { shot: 1, stop: last ? 9 : 2 }); } }
      else if (z.kind === 'shatter' && z.age === z.life && e.state === 'frozen') { this.emit('shatter', e); this.strike(z.owner, e, { dmg: z.dmg, stun: 40, kb: [9, -14], wall: 1, kind: 'special', fromShot: 1, group: 'sh', ultShot: 1 }, z.owner.x, { shot: 1 }); }
    }
    if (this.zones.length) this.zones = this.zones.filter(z => z.age < z.life);
  }
}

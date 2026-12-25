// The live stage behind the Workshop: a real match in the Seventh Room, with one fighter being looked at. Every
// preview is the game itself performing the move, so nothing here can promise something a fight would not deliver.
import { Match } from '../game/match.js';
import { Runner, COMBOS } from '../game/combos.js';
import { stage, endScene, ENTER, WIN } from '../game/scenes.js';
import { ARTS } from '../game/arts.js';
import { dress } from '../render/rig.js';
import { tidy } from '../render/sprites.js';
import { enlist } from '../game/forge.js';
import { save } from '../core/save.js';
const MOVES = [[{ right: 1 }, 46], [{}, 12], [{ left: 1 }, 40], [{}, 10], [{ right: 1, dash: 1 }, 1], [{}, 26], [{ up: 1 }, 1], [{}, 52], [{ left: 1, dash: 1 }, 1], [{}, 24], [{ down: 1 }, 34], [{}, 20]];
export class Booth {
  constructor(app, p) { this.app = app; this.r = app.r; this.at = .315; this.z = 1.66; this.act = null; this.id = null; this.load(p, true); }
  /** Put somebody on the stage: a file, or the id of one of the originals. Small edits carry the pose and the cloth over. */
  load(p, fresh) {
    const id = p.spec ? enlist(p.spec) : p.id; if (id === this.id && !fresh) return; const old = this.m?.f[0], r = this.r, was = this.id; this.id = id; this.p = p; tidy();
    this.make(); const f = this.m.f[0]; if (old && !fresh && this.kin(p, was)) { for (const k of ['core', 'pose', 'prev', 'pv']) f[k].set(old[k]); f.animT = old.animT; f.idleT = old.idleT; f.sw = old.sw; f.chains?.forEach((c, i) => { const o = old.chains?.[i]; if (o?.length === c.length) c.forEach((q, k) => Object.assign(q, o[k])); }); } else if (!fresh) { r.fx.ring(0, -100, 190, f.tint[1], 24, 1.3, 7); r.fx.star(0, -100, 280, f.tint[0], f.tint[1], 12); }
    this.uid = p.spec?.uid; this.act = null; this.onact?.(null);
  }
  kin(p) { return p.spec && p.spec.uid === this.uid; }
  make(cine = 'short') {
    const r = this.r, foe = 'titan', m = this.m = new Match({ p1: { id: this.id, skin: this.p.skin || 0 }, p2: { id: foe, skin: 2 }, mode: 'training', notime: 1, rounds: 1, intro: 'off', cine: save.settings.reduced ? 'short' : cine }); m.setPhase('fight'); m.events.length = 0; this.app.m = m; const cam = [r.cam.x, r.cam.y, r.cam.z], had = r.m && r.arena?.A.id === 'chamber' && r.cam.booth; r.m = m; r.domain = r.impact = null; r.dark = r.flash = r.shake = 0;
    if (!had) { r.start(m, 'chamber'); r.cam.reset(1.5, 0); } else { m.f.forEach(dress); r.fx.warm(m.f); r.cam.x = cam[0]; r.cam.y = cam[1]; r.cam.z = cam[2]; } r.demo = false; r.bare = true; r.coach = r.extra = null; r.free = false; m.f[0].place(0, 0, 1); m.f[1].place(700, 0, -1); m.f.forEach(f => f.snap(f.L.idle)); r.cam.booth = this;
  }
  /** What to show: s1, s2, ult, cinema, enter, win, moves, light, heavy or a combo number. */
  play(kind) {
    const c = this.m.f[0].c, wide = kind === 'cinema' || kind === 'enter' || kind === 'win'; this.make(kind === 'cinema' ? 'full' : 'short'); const m = this.m, f = m.f[0], e = m.f[1]; f.energy = f.eMax; f.cd = 0; this.act = { kind, t: 0, rest: 0, wide };
    const art = k => { const a = ARTS[c.spec?.power[k]], R = a?.reach || c.ai[k] || [200, 300]; return Math.max(120, Math.min(360, (R[0] + R[1]) / 2)); };
    if (wide && kind !== 'cinema') stage(f, (kind === 'enter' ? ENTER : WIN)[f.id], 0);
    else if (kind !== 'moves') { const d = typeof kind === 'number' || kind === 'light' || kind === 'heavy' ? 190 : art(kind === 'cinema' ? 'ult' : kind); f.place(-d * .45, 0, 1); e.place(d * .55, 0, -1); f.snap(f.L.idle); e.snap(e.L.idle); }
    if (typeof kind === 'number') this.run = new Runner(COMBOS[f.id][kind].route); if (kind === 'light') this.run = new Runner(['l1', 'l2', 'l3']); this.onact?.(this.act);
  }
  stop() { if (!this.act) return; const m = this.m, f = m.f[0]; if (f.scene) endScene(f, true); this.make(); this.act = null; this.onact?.(null); }
  step() {
    const m = this.m, [f, e] = m.f, A = this.act; let i = {}; if (!A || A.kind === 'enter' || A.kind === 'win' || A.kind === 'moves') { if (Math.abs(e.x) < 690) e.place(700, 0, -1); e.hidden = 3; e.trail.length = 0; if (!A) { f.energy = 0; if (f.x) f.vx = -f.x * .1; } }
    if (A) {
      const t = A.t++, K = A.kind; if (K === 'enter' || K === 'win') { if (!f.scene || t > (K === 'win' ? 210 : 150)) return this.stop(); }
      else if (K === 'moves') { let n = t - 14; if (n >= 0) for (const [k, len] of MOVES) { if (n < len) { i = k; break; } n -= len; if (k === MOVES.at(-1)[0]) { A.rest = 99; } } }
      else if (t >= 20) { if (typeof K === 'number' || K === 'light') i = this.run.think(f, e); else if (t === 20) i = K === 's2' ? { down: 1, special: 1 } : K === 's1' ? { special: 1 } : K === 'heavy' ? { heavy: 1 } : { ult: 1 }; if (t > 26 && !f.mv && !m.cine && f.state === 'free' && !m.shots.length && !m.pillars.length && !m.zones.length && e.state === 'free' && !(this.run && !this.run.done && !this.run.failed && typeof K === 'number')) A.rest++; }
      if (A.rest > 26 || t > 620) return this.stop();
    }
    e.hp = Math.max(e.hp, 40); m.step(i, {}); this.r.step(m);
  }
  close() { this.r.bare = false; this.r.cam.booth = null; this.r.domain = this.r.impact = null; tidy(true); }
}

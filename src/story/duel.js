// Fights with a reason. The match engine is untouched: a duel watches it from outside, tops up or drains what its
// rule needs, and decides when the point has been made.
import { Fighter } from '../game/fighter.js';
import { dress } from '../render/rig.js';
import { CHARS } from '../game/characters.js';
import { save } from '../core/save.js';
import { play } from '../core/audio.js';
import { Talker } from './trials.js';
const LV = [{ give: 1.3, take: .55, ai: -1 }, { give: 1.05, take: .85, ai: 0 }, { give: 1, take: 1.1, ai: 1 }];
export const RULES = {
  beat: 'Win the fight', yield: 'Prove your point', waves: 'Beat them one after another', quiet: 'Last the time without filling the noise meter', guard: 'Keep the pressure on, or the lanterns go out', last: 'Win, or last the time', peace: 'Last the time without striking', breath: 'Win before your strength runs out', rage: 'Win while you still can'
};
export class Duel {
  constructor(def, pack, tale, done) { Object.assign(this, { def, pack, tale, finished: done, mode: 'story', duel: true, solo: true, ladder: false, free: true, count: 0, arena: def.place, music: def.music, amb: def.amb, p1: { id: def.hero, skin: 0 }, p2: { id: def.foe.id, skin: def.foe.skin || 0, name: def.foe.name } }); this.rule = def.rule; this.lv = LV[save.story.level]; this.fightLevel = Math.max(0, Math.min(3, def.foe.ai + this.lv.ai)); }
  setup() { this.t = 0; this.wave = 1; this.noise = 0; this.lamp = 100; this.calm = 0; this.idle = 0; this.again = this.rule.again || 0; this.over = null; this.struck = 0; this.fell = 0; this.fired = new Set(); this.tk = new Talker(this.pack); this.clock = (this.rule.secs || 0) * 60; this.saw = [0, 0]; }
  config() { const d = this.def, n = d.foe.hp || 1; return { p1: { ...this.p1 }, p2: { ...this.p2, ai: this.fightLevel }, mode: 'story', rounds: 1, time: 99, notime: !this.rule.secs, goal: d.goal, label: '', intro: 'off', cine: save.settings.ults === 'short' || save.settings.reduced ? 'short' : 'full', dmgMul: [this.lv.give / n, this.lv.take * (['quiet', 'peace'].includes(this.rule.type) ? .6 : 1)], final: false }; }
  get gauge() { const r = this.rule; if (r.type === 'quiet') return [this.noise / 100, this.noise > 66 ? '#ff3d5e' : '#bd84ff', 'Noise']; if (r.type === 'guard') return [this.lamp / 100, this.lamp < 34 ? '#ff3d5e' : '#ffcf7a', r.label]; if (r.type === 'rage') return [Math.min(1, this.t / 3600), '#ff6a58', 'Heat']; if (r.type === 'peace') return [1 - this.clock / (r.secs * 60), '#8fe9ff', 'Standing']; if (r.type === 'waves' || r.type === 'guard') return [0, '#fff', '']; return null; }
  goal(m, won = true) { if (this.over) return; this.over = won ? 'won' : 'lost'; const [a, b] = m.f; for (const f of m.f) if (f.seq) { f.seq = null; } if (won) this.bark('end'); m.finish(won ? a : b, won ? b : a, 'goal'); }
  bark(k) { this.def.barks.forEach(([c, l], i) => { if (c !== k || this.fired.has(i)) return; this.fired.add(i); let s = l; for (let j = i + 1; this.def.barks[j]?.[0] === '+'; j++) { this.fired.add(j); s += ' ' + this.def.barks[j][1]; } this.tk.add(s); }); }
  /** Runs before each step of the match. */
  before(m) { this.hp0 = m.f.map(f => f.hp); }
  /** Runs after each step of the match. */
  watch(m) {
    const [a, b] = m.f, r = this.rule; this.tk.step(); if (m.phase === 'ready' && m.pt < 3) this.fell = 0; if (this.over || m.cine) return; const hit = Math.max(0, this.hp0[1] - b.hp), hurt = Math.max(0, this.hp0[0] - a.hp);
    // somebody is down, but the point is not made yet
    if (m.phase === 'ko') { if (m.how !== 'ko') { this.over = r.secs || m.winner === a ? 'won' : 'lost'; return; } if (m.winner === a) { if ((r.type === 'waves' || r.type === 'guard') && this.wave < r.n) { if (m.pt > 64) this.nextFoe(m); return; } if (['quiet', 'peace'].includes(r.type)) return; this.over = 'won'; this.bark('end'); } else if (this.again > 0) { if (m.pt > 58) { this.again--; this.raise(m, a); } } else this.over = 'lost'; return; }
    if (m.phase !== 'fight') return; this.t++; if (this.t % 60 === 0) this.bark('t' + this.t / 60); const e = b.hp / b.maxHp * 100; for (const [c] of this.def.barks) if (c[0] === 'e' && c !== 'end' && e <= +c.slice(1)) this.bark(c);
    if (r.secs) { if (r.type === 'peace') { if (hit > 0 && !this.wasHit) { this.clock = Math.min(r.secs * 60, this.clock + 300); this.struck++; play('miss'); } this.wasHit = hit > 0; } if (--this.clock <= 0) { this.goal(m); return; } m.clock = this.clock + 3; } else m.clock = 5940;
    if (r.type === 'yield' && (e <= r.at * 100 || r.combo && a.combo >= r.combo)) this.goal(m);
    if (r.type === 'quiet' || r.type === 'peace') { a.stamina = Math.min(100, a.stamina + .3); if (b.hp < b.maxHp * .5) b.hp = b.maxHp * .5; if (r.type === 'quiet') { this.noise = Math.max(0, Math.min(100, this.noise + hit * 1.5 + hurt * .9 - .035)); if (this.noise > 60) this.bark('noise'); if (this.noise >= 100) this.goal(m, false); } }
    if (r.type === 'guard') { this.idle = hit ? 0 : this.idle + 1; if (hit) this.lamp = Math.min(100, this.lamp + hit * .6); if (this.idle > 100) this.lamp -= [.06, .1, .14][save.story.level]; if (this.lamp <= 0) this.goal(m, false); }
    if (r.type === 'breath') { const d = r.drain * [.6, 1, 1.12][save.story.level]; if (a.hp > 2) a.hp -= d; else if (this.t % 30 === 0) a.hp = Math.max(1, a.hp - 1); if (hit) a.hp = Math.min(a.maxHp, a.hp + hit * .32); } if (r.type === 'rage') { const k = 1 + Math.min(.6, this.t / 5400); m.cfg.dmgMul = [this.lv.give * k, this.lv.take * k]; } if (r.charge && Math.abs(a.vx) > 1) a.energy = Math.min(300, a.energy + r.charge * .5);
  }
  nextFoe(m) {
    this.wave++; const a = m.f[0], id = this.def.foes?.[this.wave - 1] || this.def.foe.id, b = new Fighter(id, 1, this.def.foe.skin || 0, m.rand); b.reset(1); const s = a.x > 0 ? -1 : 1; b.stand(s * 520, -s); b.energy = 100; m.f[1] = b; dress(b); m.shots = []; m.pillars = []; m.zones = []; m.cine = null; m.winner = null; m.over = false; m.how = ''; m.slow = 1; m.slowT = 0; a.wins = 0; if (a.scene) a.scene = null; m.setPhase('fight'); a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .14); m.cfg.p2 = { ...m.cfg.p2, id, name: 'Echo of ' + CHARS[id].name }; this.tale.swapped(this, m); this.bark('w' + this.wave);
  }
  raise(m, a) { m.winner = null; m.over = false; m.how = ''; m.f[1].wins = 0; if (m.f[1].scene) m.f[1].scene = null; a.hp = a.maxHp * .45; a.energy = 300; a.interrupt(); a.state = 'rise'; a.t = 0; a.stun = 0; a.vx = a.vy = 0; a.inv = 70; m.slow = 1; m.slowT = 0; m.setPhase('fight'); this.tale.stood(this, m); }
  result(m) { const won = this.over === 'won', a = m.f[0], r = this.rule; return won ? { medal: r.type === 'peace' ? this.struck === 0 ? 'mercy' : null : r.type === 'quiet' ? this.noise < 50 ? 'hush' : null : a.hp / a.maxHp > .6 ? 'poise' : null } : { fail: true, why: r.type === 'quiet' && this.noise >= 100 ? 'Too loud. They were waking.' : r.type === 'guard' && this.lamp <= 0 ? 'The lanterns went out.' : r.type === 'breath' ? 'The breath got away from her.' : 'You were beaten.' }; }
}
/** Optional challenges and what earns them. */
export const MEDALS = { look: ['Took it all in', 'Look at everything in a walk'], poise: ['Poise', 'Win a story fight above 60% health'], hush: ['Hush', 'Keep the noise under half'], mercy: ['Open hands', 'Never strike her once'], steady: ['Steady', 'Hold through a storm without being moved'], tune: ['In tune', 'Finish a tuning almost perfectly'] };

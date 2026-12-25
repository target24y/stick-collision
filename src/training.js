// Training coach: combo objectives, demonstrations and the input log. No drawing and no DOM.
import { COMBOS, Runner, press } from './game/combos.js';
export const SPEEDS = [1, .5, .25];
export class Coach {
  constructor(id, cleared = {}) { this.id = id; this.list = COMBOS[id]; this.cleared = cleared; const i = this.list.findIndex(c => !cleared[c.name]); this.i = i < 0 ? 0 : i; this.speed = 0; this.boxes = false; this.log = true; this.history = []; this.prog = 0; this.flash = 0; this.demo = null; this.wait = 0; this.note = ''; this.noteT = 0; }
  get combo() { return this.list[this.i]; }
  choose(i) { this.i = (i + this.list.length) % this.list.length; this.prog = 0; this.flash = 0; this.demo = null; }
  /** Put both fighters back in the middle with full bars. */
  place(m) { m.f.forEach((f, i) => { if (f.seq) return; f.interrupt(); f.state = 'free'; f.vx = f.vy = 0; f.hp = f.maxHp; f.combo = 0; f.chain = []; f.used.clear(); f.buf = {}; f.place(i ? 95 : -95, 0, i ? -1 : 1); f.snap(f.L.idle); f.warp = 0; }); m.f[0].energy = 300; m.f[0].cd = 0; m.stop = 0; m.shots = []; m.pillars = []; m.zones = []; }
  watch(m) { this.place(m); this.demo = new Runner(this.combo.route); this.wait = 24; this.prog = 0; this.say('Watch'); }
  say(t, n = 70) { this.note = t; this.noteT = n; }
  /** Buttons for player one: the demonstration while it plays, otherwise whatever the player pressed. */
  input(m, human) {
    if (!this.demo) return human; if (m.phase !== 'fight') return {}; if (Object.values(human).some(Boolean) && this.wait <= 0) { this.demo = null; this.say('Your turn'); return human; }
    if (this.wait-- > 0) return {}; const out = this.demo.think(m.f[0], m.f[1]); if (this.demo.failed) this.demo = null; else if (this.demo.done && !m.f[0].mv && !m.f[0].combo) { this.demo = null; this.place(m); this.say('Your turn', 100); } return out;
  }
  after(m, inp) {
    const f = m.f[0], ks = ['light', 'heavy', 'special', 'ult', 'dash', 'up'].filter(k => inp[k]); if (this.noteT > 0) this.noteT--; if (this.flash > 0) this.flash--;
    if (ks.length) { this.history.unshift({ k: ks.map(k => (inp.down && k !== 'up' ? ['down', k] : [k])).flat(), at: m.frames }); if (this.history.length > 9) this.history.pop(); }
    const R = this.combo.route, ch = f.chain; let p = 0, j = 0; for (const k of R) { if (k === 'up') { if (ch.length > j || (j && !f.grounded)) { p++; continue; } break; } if (ch[j] === k) { p++; j++; } else break; }
    if (ch.length > j) p = 0; if (f.combo || p) this.prog = p; else if (!this.flash) this.prog = 0;
    if (p === R.length && !this.flash) { this.flash = 130; if (!this.demo) { const fresh = !this.cleared[this.combo.name]; this.cleared[this.combo.name] = 1; this.say(fresh ? 'Cleared' : 'Again, nice', 110); return fresh; } } return false;
  }
}
/** The buttons of a route, one entry per step. */
export const steps = (id, route) => route.map((k, i) => { const p = press(id, route[i - 1], k); return { key: k, btn: p.down ? ['down', ...Object.keys(p).filter(b => b !== 'down')] : Object.keys(p) }; });

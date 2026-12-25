// What the fighters say in ordinary matches: a word on the way in, one with the ultimate, one at the end.
// It only ever watches the fight, so replays and the rules are not touched by it.
import { line } from './script.js';
import { remark, talk } from './speech.js';
import { utter } from './made.js';
/** Made fighters say their own words; everybody else picks one of two. */
const chat = (f, k) => (f.c.spec ? utter(f.c.spec, k === 'in' ? 'enter' : k) : remark(`${f.c.says || f.id}.${k}${any()}`));
const any = () => 1 + (Math.random() * 2 | 0), pair = (a, b) => a !== b && line(`target/target+${a === 'target' ? b : a}.a`) && (a === 'target' || b === 'target') ? `target+${a === 'target' ? b : a}` : line(`core/${a}+${b}.a`) ? `${a}+${b}` : line(`core/${b}+${a}.a`) ? `${b}+${a}` : null;
/** Watches one match. Call it after every step of the match and before the pictures use up its events. */
export class Chatter {
  constructor(m) { this.m = m; this.said = 0; this.cine = null; this.quiet = 0; this.over = false; const [a, b] = m.f; this.key = m.phase === 'intro' ? pair(a.c.says || a.id, b.c.says || b.id) : null; this.open = m.phase === 'intro' ? 0 : 9; this.who = m.f[Math.random() * 2 | 0]; }
  step() {
    const m = this.m; if (this.quiet > 0) this.quiet--;
    if (this.open < 2 && m.phase !== 'fight') { const busy = talk.now && !talk.now.over; if (!busy && m.pt > (this.open ? 0 : 44)) { const k = this.key ? `${this.key}.${this.open ? 'b' : 'a'}` : null; if (k) this.now = remark(k); else if (!this.open) this.now = chat(this.who, 'in'); this.open++; } }
    if (m.phase === 'fight') this.open = 9;
    if (m.cine && m.cine !== this.cine && !this.quiet) { this.quiet = 1500; chat(m.cine.who, 'ult'); } this.cine = m.cine;
    if (m.phase === 'win' && m.over && m.winner && !this.over) { this.over = true; chat(m.winner, 'win'); }
  }
}

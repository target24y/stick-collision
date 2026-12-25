// Runs a scene written in the stage language (see docs/STORY_ARCHITECTURE.md). One row is one moment; commands on a
// row are separated by semicolons and happen together. A row that is just a line id is spoken, and waits for its end.
import { Actor, ACTS } from './acting.js';
import { say, prime, talk, hushNow, subtitle } from './speech.js';
import { line } from './script.js';
import { Stage } from '../render/cinema.js';
import { CHARS } from '../game/characters.js';
import { PROPS } from '../render/props.js';
import { PLATES } from '../render/plates.js';
import { ARENAS } from '../render/arenas.js';
import { play, music, ambience, sting } from '../core/audio.js';
import { save } from '../core/save.js';
const num = v => +v, MOODS = ['calm', 'sad', 'shut', 'wide', 'glad', 'soft', 'hard', 'fierce'], VERBS = ['at', 'go', 'run', 'face', 'mood', 'out', 'fade', 'shake', 'like', 'tilt'], CMDS = ['place', 'music', 'amb', 'cut', 'cam', 'track', 'in', 'prop', 'put', 'gone', 'plate', 'black', 'open', 'sfx', 'sting', 'quake', 'white', 'title', 'note', 'wait', 'dim', 'bars', 'fx', 'clear', 'hush'];
export const isLine = s => /^[a-z]\d\d$/.test(s);
/** Turn a scene's text into rows of [command, ...arguments]. */
export function parse(text) { return text.trim().split('\n').map(r => r.trim()).filter(r => r && !r.startsWith('#')).map(r => r.split(';').map(c => { const a = c.trim().split(/\s+/); return ['title', 'note'].includes(a[0]) ? [a[0], ...c.trim().slice(a[0].length + 1).split('|').map(s => s.trim())] : a; })); }
/** Everything wrong with a scene, as text. The tests run this over every chapter. */
export function faults(text, pack) {
  const out = [], who = new Set(), props = new Set(); for (const row of parse(text)) for (const a of row) {
    if (isLine(a[0])) { if (!line(`${pack}/${a[0]}`)) out.push(`no line ${pack}/${a[0]}`); continue; } if (a[0] === 'in') { const id = a[1].split(':').pop(); who.add(a[1].split(':')[0]); if (!CHARS[id]) out.push('no such person ' + id); if (a[4] && !ACTS[a[4]] && a[4] !== 'idle') out.push('no such pose ' + a[4]); continue; }
    if (a[0] === 'prop') { const n = a[1].split(':'); props.add(n[0]); if (!PROPS[n.at(-1)]) out.push('no such prop ' + n.at(-1)); continue; } if (a[0] === 'plate' && a[1] !== '-' && !PLATES[a[1]]) out.push('no such plate ' + a[1]); if (a[0] === 'place' && !ARENAS[a[1]]) out.push('no such place ' + a[1]); if ((a[0] === 'put' || a[0] === 'gone') && !props.has(a[1]) && !who.has(a[1])) out.push(`${a[0]} ${a[1]}: not here`);
    if (CMDS.includes(a[0])) continue; if (!who.has(a[0])) { out.push('not on stage: ' + a.join(' ')); continue; } if (!VERBS.includes(a[1]) && !ACTS[a[1]] && a[1] !== 'idle') out.push('cannot ' + a.join(' ')); if (a[1] === 'mood' && !MOODS.includes(a[2])) out.push('no such mood ' + a[2]);
  } return out;
}
export class Scene {
  /** def.text: the scene. pack: whose dialogue. done: called when it ends or is skipped. */
  constructor(r, def, pack, done) { this.r = r; this.st = new Stage(r); this.rows = parse(def.text); this.pack = pack; this.done = done; this.i = -1; this.wait = 0; this.h = null; this.t = 0; this.live = true; this.hold = false; this.next(); }
  next() {
    while (this.live && ++this.i < this.rows.length) { this.wait = 0; this.h = null; for (const c of this.rows[this.i]) this.run(c); if (this.h || this.wait > 0) { const up = this.rows.slice(this.i + 1, this.i + 5).flat().filter(c => isLine(c[0]))[0]; if (up) prime(`${this.pack}/${up[0]}`); return; } }
    if (this.live && this.i >= this.rows.length) this.end();
  }
  end() { if (!this.live) return; this.live = false; hushNow(); subtitle(null); this.done(this); }
  run([c, ...a]) {
    const S = this.st, on = k => S.actor(k);
    if (isLine(c)) { const key = `${this.pack}/${c}`, l = line(key), h = say(key); if (a[0] !== '&') this.h = h; this.speaker = l && (on(l.who) || (l.who === 'nar' ? null : on(l.who))); this.saying = h; if (this.speaker && a[0] !== 'still') for (const o of S.actors) if (o !== this.speaker && o.goal === null && o.heed && Math.abs(o.x - this.speaker.x) > 30) o.turn(this.speaker.x > o.x ? 1 : -1); return; }
    switch (c) {
      case 'place': S.set(a[0]); return; case 'music': music(a[0] === '-' ? null : a[0]); return; case 'amb': ambience(a[0] === '-' ? null : a[0]); return;
      case 'cut': S.cut(...a.map(num)); return; case 'cam': S.pan(...a.map(num)); return; case 'track': S.move = null; S.track = a[0] === '-' ? null : a[0]; return;
      case 'in': { const [k, id = k] = a[0].split(':'), f = new Actor(id, num(a[1]), num(a[2] || 1), a[3] || 'stand', num(a[4] || 0)); f.key = k; f.heed = a[5] !== 'still' && !['queen', 'baker', 'bride', 'groom', 'guard', 'wren', 'sleeper'].includes(id); S.actors.push(f); return; }
      case 'prop': { const [k, n = k] = a[0].split(':'), p = { key: k, n, x: num(a[1] || 0), y: num(a[2] || 0), s: num(a[3] || 1), d: num(a[4] || 1), z: num(a[5] || 0) }; S.props.push(p); return; }
      case 'put': { const p = S.prop(a[0]); if (p) p[a[1]] = isNaN(a[2]) ? a[2] : num(a[2]); return; } case 'gone': S.props = S.props.filter(p => p.key !== a[0]); S.actors = S.actors.filter(p => p.key !== a[0]); return;
      case 'plate': S.show(a[0] === '-' ? null : a[0], num(a[1] || 900)); return; case 'black': S.blackTo = 1; S.blackV = 1 / num(a[0] || 40); this.wait = Math.max(this.wait, num(a[0] || 40)); return; case 'open': S.blackTo = 0; S.blackV = 1 / num(a[0] || 40); return;
      case 'sfx': play(a[0], a[1] === undefined ? undefined : isNaN(a[1]) ? a[1] : num(a[1])); return; case 'sting': sting(a[0]); return; case 'quake': if (save.settings.shake && !save.settings.reduced) this.r.shake = num(a[0] || 10); return; case 'white': S.white = save.settings.reduced ? .3 : num(a[0] || .9); return;
      case 'title': S.title = { a: a[0], b: a[1], t: 0, len: 250 }; play('bell', 50); this.wait = Math.max(this.wait, 210); return; case 'note': S.note = { a: a[0], b: a[1], t: 0, len: 230 }; return; case 'wait': this.wait = Math.max(this.wait, num(a[0])); return;
      case 'dim': S.dimTo = num(a[0]); return; case 'bars': S.barsTo = num(a[0]); return; case 'clear': S.actors = []; S.props = []; return; case 'hush': hushNow(); return; case 'fx': this.fx(a); return;
    }
    const f = on(c); if (!f) return; const v = a[0];
    if (v === 'at') { f.stand(num(a[1]), num(a[2] || f.dir), f.pose); f.goal = null; } else if (v === 'go' || v === 'run') { f.go(num(a[1]), v === 'run' ? 2 : 1); if (a[2]) f.after = q => q.do(a[2]); if (a[3]) { const d = num(a[3]), g = f.after; f.after = q => { g?.(q); q.turn(d); }; } } else if (v === 'face') f.turn(isNaN(a[1]) ? ((on(a[1])?.x ?? 0) > f.x ? 1 : -1) : num(a[1])); else if (v === 'mood') f.mood = a[1] === 'fierce' ? undefined : a[1]; else if (v === 'out') { f.fadeTo = 0; f.fadeN = 16; f.after2 = null; setTimeout(() => f.gone = true, 700); } else if (v === 'fade') { f.fadeTo = num(a[1]); f.fadeN = num(a[2] || 1); } else if (v === 'shake') f.shake = num(a[1] || 3); else if (v === 'tilt') f.tilt = num(a[1]); else if (v === 'like') { f.color = f.c.skins[num(a[1])][0]; } else f.do(v);
  }
  fx([k, x = 0, y = -90, col = '#ffe2a0']) {
    const F = this.r.fx, X = this.st.actor(x)?.x ?? num(x), Y = num(y); if (k === 'ring') F.ring(X, Y, 300, col, 40, 1, 9); else if (k === 'floor') F.ring(X, 0, 420, col, 44, .2, 10); else if (k === 'star') F.star(X, Y, 340, col, '#ffffff', 14); else if (k === 'dust') F.burst('dust', 16, X, -6, -1.57, 9, 46, 44, '#b9b3cf', -.02, 1.6); else if (k === 'rocks') { F.burst('rock', 14, X, Y, 1.57, 4, 60, 13, '#6a4a50', .5, 1.4); F.burst('dust', 10, X, Y, 1.57, 3, 60, 50, '#b9b3cf', .02, 1.4); } else if (k === 'shards') F.burst('shard', 26, X, Y, 0, 13, 60, 12, col, .3, 3.2); else if (k === 'smoke') F.burst('smoke', 18, X, Y, -1.57, 5, 70, 80, col, -.03, 3.2); else if (k === 'flame') F.burst('flame', 24, X, Y, -1.57, 10, 50, 46, '#ff6a1e', -.1, 1.4); else if (k === 'glow') F.burst('glow', 22, X, Y, -1.57, 5, 80, 20, col, -.02, 3.2); else if (k === 'spark') { F.burst('spark', 16, X, Y, -1.57, 12, 30, 3, col, .4, 2); for (let i = 0; i < 4; i++) F.arc(X, Y, X + (Math.random() - .5) * 260, Y + (Math.random() - .5) * 220, col, 12); } else if (k === 'bolt') F.arcs.push({ a: [X, -720], b: [X, Y], c: col, life: 14, max: 14, w: 7 });
  }
  step() {
    this.t++; this.st.step(); if (!this.live) return; const h = this.saying; if (this.speaker && h && !h.over && !['lie', 'sleep'].includes(this.speaker.act)) this.speaker.say = 9;
    if (this.h) { if (!this.h.over) return; if (!save.settings.auto && !this.pressed) { this.hold = true; return; } this.hold = false; this.pressed = false; this.gap = (this.gap ?? 14) - 1; if (this.gap > 0) return; this.gap = undefined; this.h = null; if (this.wait <= 0) return this.next(); }
    if (this.wait > 0 && --this.wait > 0) return; this.next();
  }
  /** One press: finish the line being spoken, or cut a pause short. */
  press() { if (!this.live) return; if (this.h && !this.h.over) { this.h.stop(); this.pressed = true; this.gap = 2; } else if (this.hold) this.pressed = true; else if (this.wait > 8 && this.i > 0) this.wait = Math.min(this.wait, 8); }
  draw(a) { this.st.draw(a); if (this.hold) { const r = this.r; r.hud.text(r.g, 'NEXT', r.VW - 76, 702, 18, Math.floor(this.t / 24) % 2 ? '#ffe2a8' : '#8a90ac'); } }
}

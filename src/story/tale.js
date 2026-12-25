// Carries the player through a chapter: loads its sound, runs its pieces in order, saves after each one, and hands
// over to the screens in ui/story.js whenever a decision is needed.
import { CHAPTERS, chapter } from './chapters.js';
import { Scene, parse } from './director.js';
import { Walk, Gale, Tune } from './trials.js';
import { Duel, MEDALS } from './duel.js';
import { openPack, hushNow, subtitle, freeze, thaw, talk } from './speech.js';
import { LORE } from './lore.js';
import { Brain } from '../game/ai.js';
import { CHARS } from '../game/characters.js';
import { ARENAS } from '../render/arenas.js';
import { PLATES, plate } from '../render/plates.js';
import { Stage } from '../render/cinema.js';
import { music, ambience, preload, play, muffle } from '../core/audio.js';
import { input, clearInput } from '../core/input.js';
import { save, store, award, levelOf, UNLOCKS } from '../core/save.js';
const TRIAL = { walk: Walk, gale: Gale, tune: Tune };
/** A living picture behind the story menus. */
export class Backdrop { constructor(r, name) { this.st = new Stage(r); this.st.bars = this.st.barsTo = 0; this.st.black = 0; this.st.dimTo = 0; this.pick(name); } pick(name) { if (this.name === name) return; this.name = name; this.st.show(name, 3600); } step() { this.st.step(); if (this.st.plate && this.st.plate.t > this.st.plate.len) this.st.plate.t = this.st.plate.len; } draw(a) { this.st.draw(a); } press() { } }
export const sceneOf = (ch, id) => chapter(ch).scenes[id];
export const pieces = ch => chapter(ch).nodes.length;
/** How far through a chapter a checkpoint is, 0 to 1. */
export const progress = ch => save.story.done[ch] ? 1 : save.story.at?.ch === ch ? save.story.at.node / pieces(ch) : 0;
/** Which optional challenges a chapter offers: one per playable piece, keyed by its position. */
export function challenges(ch) { return chapter(ch).nodes.map(([k, d], i) => { if (k === 'scene') return null; const r = d.rule?.type, m = k === 'walk' ? 'look' : k === 'gale' ? 'steady' : k === 'tune' ? 'tune' : r === 'peace' ? 'mercy' : r === 'quiet' ? 'hush' : 'poise'; return { key: `${ch}.${i}`, goal: d.goal, medal: m, name: MEDALS[m][0], how: MEDALS[m][1], got: !!save.story.medals[`${ch}.${i}`] }; }).filter(Boolean); }
export const medalCount = () => [Object.keys(save.story.medals).length, CHAPTERS.reduce((a, c) => a + c.nodes.filter(n => n[0] !== 'scene').length, 0)];
export class Tale {
  /** show: the screens to call. ch, node: where to begin. only: watch one scene, then come back. replay: play again without moving the checkpoint. */
  constructor(app, show, { ch, node = 0, only = null, back = null, replay = false }) { Object.assign(this, { app, show, ch, node, only, back, replay, C: chapter(ch), pack: 'ch' + ch, fails: 0, fresh: [], medals: [], live: true }); talk.log.length = 0; }
  /** The curtain falls, sound is fetched, and the first piece begins. */
  begin() { const C = this.C, title = `<h2 class="d">${C.name}</h2><p class="d">Chapter ${C.n}</p><small>${this.node ? 'Continuing where you left off' : C.blurb}</small>`; return this.app.curtain(title, async () => { this.show.clear(); music(null); ambience(null); await Promise.race([openPack(this.pack), new Promise(ok => setTimeout(ok, 9000))]); preload(this.tunes()); this.app.scene = 'story'; await this.run(); }); }
  tunes() { const N = this.C.nodes.slice(this.node, this.node + 3), L = new Set(); for (const [k, d] of N) if (k === 'scene') { for (const row of parse(this.C.scenes[d])) for (const c of row) if (c[0] === 'music' && c[1] !== '-') L.add(c[1]); } else L.add(d.music); return [...L].slice(0, 2); }
  mark() { if (this.replay || this.only) return; save.story.at = { ch: this.ch, node: this.node }; save.story.open = Math.max(save.story.open, this.ch); store(); }
  run() {
    if (!this.live) return; const app = this.app; if (this.only) { app.tell(this, new Scene(app.r, { text: this.C.scenes[this.only] }, this.pack, () => this.leave())); this.seen(this.only); return; }
    if (this.node >= this.C.nodes.length) { this.finish(); return; } this.mark(); const [kind, d] = this.C.nodes[this.node]; preload(this.tunes());
    if (kind === 'scene') { this.seen(d); app.tell(this, new Scene(app.r, { text: this.C.scenes[d] }, this.pack, () => this.next())); } else if (kind === 'fight') return this.fight(d); else app.tell(this, new TRIAL[kind](app.r, d, this.pack, this, q => this.ended(q)), true);
  }
  seen(id) { save.story.seen[`${this.ch}${id}`] = 1; for (const row of parse(this.C.scenes[id])) for (const c of row) if (c[0] === 'plate' && c[1] !== '-') save.story.art[c[1]] = 1; }
  next(q) { if (!this.live) return; if (q?.medal) this.reward(q.medal); this.node++; this.fails = 0; this.run(); }
  reward(m) { const key = `${this.ch}.${this.node}`; if (save.story.medals[key]) return; save.story.medals[key] = m; this.medals.push(m); this.show.toast(MEDALS[m][0], `Challenge met: ${MEDALS[m][1].toLowerCase()}.`); play('unlock'); }
  ended(q) { if (!this.live) return; if (q.fail) { this.fails++; this.show.failed(this, q.why); } else this.next(q); }
  retry() { this.run(); }
  fight(d) { const s = new Duel(d, this.pack, this, q => this.ended(q)), c = CHARS[d.hero]; this.duel = s; return this.app.duel(s, `<h2 class="d" style="color:${c.color}">${c.name}</h2><p class="d">${d.goal}</p><small>${d.how}</small>`); }
  /** The next challenger steps in without the fight stopping. */
  swapped(s, m) { const r = this.app.r; this.app.brains[1] = new Brain(s.fightLevel); r.hud.setup(m, r.VW, r.res); r.hud.q0 = r.hud.q1 = null; r.hud.victor = null; r.domain = r.impact = null; r.dark = 0; r.hud.say('ONE MORE', '', '#ffe2a8', 70, 84); r.fx.star(m.f[1].x, -110, 300, '#f2d59a', '#ffffff', 12); play('vanish'); }
  stood(s, m) { const r = this.app.r; r.hud.victor = null; r.hud.say('GET UP', '', '#ff8a5a', 70, 96); r.fx.star(m.f[0].x, -90, 360, m.f[0].color, '#ffffff', 14); play('flare'); }
  /** Something looked at closely enough to be written down. */
  found(id) { const L = LORE.find(l => l.find === id); if (!L || save.story.lore[L.id]) return; save.story.lore[L.id] = 1; this.fresh.push(L.id); store(); this.show.toast('Noted in the Archives', L.name); play('chime'); }
  finish() {
    this.live = false; hushNow(); subtitle(null); const S = save.story, first = !S.done[this.ch], ach = [], out = { first, xp: 0, unlocks: [], ach, medals: this.medals, lore: this.fresh, last: this.ch === CHAPTERS.length }; if (first) { const a = levelOf(save.xp); S.done[this.ch] = 1; out.xp = 120; save.xp += 120; const b = levelOf(save.xp); out.unlocks.push(...UNLOCKS.filter(u => u.story === this.ch).map(u => u.name), ...UNLOCKS.filter(u => u.lv > a && u.lv <= b).map(u => u.name)); if (this.ch === 1) award('story1', ach); if (out.last) { award('storyend', ach); S.fin = 1; } }
    if (medalCount()[0] >= medalCount()[1]) award('medals', ach); if (!this.replay) { S.open = Math.max(S.open, Math.min(CHAPTERS.length, this.ch + 1)); S.at = out.last ? null : { ch: this.ch + 1, node: 0 }; } store(); this.app.quit(); this.show.finished(this, out);
  }
  leave() { this.live = false; hushNow(); subtitle(null); clearInput(); const b = this.back; this.app.quit(); if (b) b(); else this.show.home(); }
}
export { freeze, thaw, talk, MEDALS, input, muffle, PLATES, plate, ARENAS };

// Replays. A match is a seed, a setup and the buttons that were pressed; everything else can be worked out again.
// Buttons are stored as run lengths, so a two minute match is a few kilobytes. No drawing here, so it is testable in Node.
import { Match, RULES } from '../game/match.js';
const BITS = ['left', 'right', 'down', 'up', 'light', 'heavy', 'special', 'ult', 'dash'], KEY = 'stick-collision:replays', KEEP = 8, none = {};
const pack = i => { let v = 0; if (i) for (let k = 0; k < 9; k++) if (i[BITS[k]]) v |= 1 << k; return v; };
const OPEN = Array.from({ length: 512 }, (_, v) => { const o = {}; for (let k = 0; k < 9; k++) if (v >> k & 1) o[BITS[k]] = true; return Object.freeze(o); });
/** A short fingerprint of where both fighters ended up. */
export const sum = m => m.f.reduce((h, f) => Math.imul(h ^ Math.round(f.x * 64) ^ Math.round(f.hp * 1024) ^ Math.round(f.energy * 32), 16777619) >>> 0, m.frames ^ 2166136261);
export class Recorder {
  constructor(m) { this.m = m; this.runs = []; this.last = -1; this.n = 0; this.moments = []; this.seen = {}; }
  /** Call with the same buttons just before each Match.step. */
  add(a, b) { const v = pack(a) | pack(b) << 9; if (v === this.last) this.n++; else { if (this.last >= 0) this.runs.push(this.last, this.n); this.last = v; this.n = 1; } }
  /** Call after each step, before the events are cleared, to notice the good parts. */
  watch(m) {
    const at = m.frames, put = (kind, side, score, text, back = 90, fwd = 100) => this.moments.push({ at, from: Math.max(0, at - back), to: at + fwd, kind, side, score, text });
    for (const e of m.events) switch (e[0]) {
      case 'dropped': if (e[2] >= 5) put('combo', e[1].side, e[2] * 1.1 + e[3] * .12, `${e[2]} hit combo`, 60 + e[2] * 16, 20); break;
      case 'ult': put('ult', e[1].side, 6.5, e[2], 24, 190); break;
      case 'finish': if (e[1].mv?.fin) put('fin', e[1].side, 7, e[1].mv.name, 130, 60); break;
      case 'breaker': put('break', e[1].side, 5, 'Broke out', 80, 70); break;
      case 'clash': put('clash', 0, 4.5, 'Projectiles collide', 60, 50); break;
      case 'ko': { const [, w, , how, perfect] = e; if (w) { const low = w.hp / w.maxHp; put('ko', w.side, 9 + (m.over ? 4 : 0) + (perfect ? 4 : 0) + (low < .15 ? 5 : 0), how !== 'ko' ? 'Time up' : perfect ? 'Perfect' : low < .15 ? 'Won by a thread' : m.over ? 'Final blow' : 'Knockout', 130, 110); } break; }
    }
  }
  end(info = {}) { const c = this.m.cfg; this.runs.push(this.last, this.n); this.last = -1; return { v: RULES, seed: this.m.seed, cfg: { p1: c.p1, p2: c.p2, mode: c.mode, rounds: c.rounds, time: c.time, label: c.label, hp1: c.hp1, intro: c.intro, cine: c.cine }, runs: this.runs, frames: this.m.frames, sum: sum(this.m), moments: best(this.moments), ...info }; }
}
/** Keep the strongest moments, never two of the same few seconds, in the order they happened. */
export function best(list, n = 6) { const out = []; for (const q of [...list].sort((a, b) => b.score - a.score)) if (out.length < n && out.every(o => q.from > o.to || q.to < o.from)) out.push(q); return out.sort((a, b) => a.from - b.from); }
export class Player {
  constructor(rec) { this.rec = rec; this.restart(); }
  restart() { this.m = new Match({ ...this.rec.cfg, seed: this.rec.seed }); this.i = 0; this.left = this.rec.runs[1] || 0; }
  get at() { return this.m.frames; }
  get done() { return this.i >= this.rec.runs.length; }
  /** True once the end is reached if the fight came out exactly as recorded. */
  get faithful() { return !this.done || sum(this.m) === this.rec.sum; }
  step() { if (this.done) return false; const v = this.rec.runs[this.i]; this.m.step(OPEN[v & 511] || none, OPEN[v >> 9] || none); if (--this.left <= 0) { this.i += 2; this.left = this.rec.runs[this.i + 1] || 0; } return true; }
  /** Jump to a frame. Going back means starting over and running forward, which takes a fraction of a second. */
  seek(t) { if (t < this.at) this.restart(); while (this.at < t && this.step()) this.m.events.length = 0; }
}
// ---- saved replays, kept apart from progress so neither can damage the other ----
export function replays() { try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l.filter(q => q && q.cfg?.p1 && q.cfg.p2 && q.runs && Array.isArray(q.moments)) : []; } catch { return []; } }
export const playable = r => r && r.v === RULES;
/** Save a replay, dropping the oldest if there are too many. False if the browser has no room or no storage. */
export function keep(r) { const l = [r, ...replays().filter(q => q.id !== r.id)].slice(0, KEEP); while (l.length) { try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { if (l.length === 1) return false; l.pop(); } } return false; }
export function discard(id) { try { localStorage.setItem(KEY, JSON.stringify(replays().filter(q => q.id !== id))); } catch { /* storage unavailable */ } }

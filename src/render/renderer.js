// Camera, composition and quality scaling. Simulation events come in, particles, sound and HUD go out.
import { bake, drawLayer, FLOOR, VH } from './arenas.js';
import { limbGlow, drawFighter, drawTrail, drawGhosts, dress, leave, stepLook, silhouette, mirror } from './rig.js';
import { Fx } from './fx.js';
import { popArt, POWERS } from './powers.js';
import './garb.js';
import { Hud } from './hud.js';
import { Camera } from './camera.js';
import { Domain, bakeDomains } from './domain.js';
import { glow, memo, canvas } from './sprites.js';
import { rgba } from '../game/characters.js';
import { direct } from '../game/scenes.js';
import { play, duck, heat, placeAt } from '../core/audio.js';
import { save } from '../core/save.js';
export const TIERS = [{ name: 'Low', res: .8, q: 0, fx: .45 }, { name: 'Medium', res: 1.08, q: 1, fx: .85 }, { name: 'High', res: 1.25, q: 2, fx: 1 }, { name: 'Ultra', res: 1.5, q: 2, fx: 1 }];
const SND = { bolt: 'bolt', fire: 'fire', shard: 'shard', quake: 'quake', zero: 'zero', nova: 'nova', eclipse: 'eclipse' };
export class Renderer {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.fx = new Fx(); this.hud = new Hud(); this.cache = new Map(); this.t = 0; this.cam = new Camera(); this.domain = null; this.impact = null; this.shake = 0; this.dark = 0; this.flash = 0; this.tier = 1; this.VW = 1280; }
  setTier(i) { this.tier = Math.max(0, Math.min(3, i)); this.fx.level = TIERS[this.tier].fx * ({ full: 1, reduced: .4, minimal: .15 }[save.settings.effects] ?? 1); this.resize(this.sw, this.sh); }
  get q() { return save.settings.effects === 'minimal' ? 0 : TIERS[this.tier].q; }
  resize(w, h) { if (!w) return; this.sw = w; this.sh = h; const dpr = window.devicePixelRatio || 1, res = Math.min(TIERS[this.tier].res, Math.max(.6, h * dpr / VH)); const VW = Math.round(VH * w / h); if (VW !== this.VW) { this.cache.clear(); this.VW = VW; if (this.arena) this.setArena(this.arena.A.id); } if (res !== this.res || this.cv.width !== Math.round(VW * res)) { this.res = res; this.cv.width = Math.round(VW * res); this.cv.height = Math.round(VH * res); if (this.m) { this.hud.setup(this.m, VW, res); this.hud.q0 = this.hud.q1 = null; } } }
  setArena(id) { const res = Math.min(1.25, this.res || 1); let b = this.cache.get(id); if (!b) { b = bake(id, this.VW, res); this.cache.set(id, b); } this.arena = b; }
  start(m, arena) { this.m = m; this.bare = false; this.cam.booth = null; this.setArena(arena); this.fx.clear(); m.f.forEach(dress); this.fx.warm(m.f); bakeDomains(m.f.map(f => f.id), m.f); this.hud.setup(m, this.VW, this.res); this.hud.q0 = this.hud.q1 = null; this.cam.VW = this.VW; this.cam.reset(1.3); if (m.phase === 'intro' && m.introLen > 100) { this.cam.x = m.f[0].x; this.cam.z = 1.2; } this.dark = this.shake = this.flash = 0; this.domain = this.impact = null; }
  /** full, subtle or off. Reduced motion always means off. */
  get style() { return save.settings.reduced ? 'off' : save.settings.camera; }
  /** One held frame of pure shape at the biggest moments: flat colour, black figures. */
  burst(f, x, y, c, n = 7) { if (!save.settings.reduced && save.settings.effects !== 'minimal') this.impact = { t: n, max: n, x, y, c, f }; }
  bump(v) { if (save.settings.shake && !save.settings.reduced) this.shake = Math.min(26, Math.max(this.shake, v)); }
  event(e, m) {
    const fx = this.fx, H = this.hud, [k, f, a, b, c] = e, quiet = this.demo, X = k === 'hit' || k === 'block' || k === 'armor' || k === 'break' ? a : typeof f === 'number' ? f : f?.x, snd = quiet ? () => {} : (n, p) => { placeAt(typeof X === 'number' ? (X - this.cam.x) / 560 : 0); play(n, p); placeAt(0); };
    switch (k) {
      case 'hit': { const [, def, x, y, dir, pow, att, kind, n] = e; fx.hit(x, y, dir, pow, att, kind); snd('hit', pow); if (pow > .45 && this.style !== 'off') this.cam.punch(pow * .055); if (att.mv?.ult || kind === 'cut') this.domain?.on('hit', x, y); H.bars[def.side].shake = 4 + pow * 12; this.bump(2 + pow * 13); if (pow > .85 && !save.settings.reduced) this.flash = Math.max(this.flash, .12); break; }
      case 'block': fx.ring(a, b, 70, '#ffffff', 12); fx.star(a, b, 130, f.color, '#ffffff', 6); fx.burst('spark', 7, a, b, c > 0 ? 0 : Math.PI, 9, 14, 2.6, '#dfe9ff', .2, 1); snd('block'); break;
      case 'armor': fx.ring(a, b, 100, f.color, 16); fx.star(a, b, 170, f.color, f.light, 8); snd('armor'); this.bump(5); break;
      case 'break': fx.ring(a, b, 210, '#ffffff', 26); fx.burst('shard', 22, a, b, 0, 14, 40, 13, '#dfe9ff', .4, 3.2); snd('break'); this.bump(14); H.say('GUARD BREAK', '', '#ffffff', 44, 62); break;
      case 'arc': for (let i = 0; i < 4; i++) fx.arc(f, a, f + (Math.random() - .5) * 240, a + (Math.random() - .5) * 240, b.light, 9); snd('bolt'); break;
      case 'move': { const soft = b.kind === 'light' || b.kind === 'air'; snd(soft ? 'light' : 'heavy'); snd('swing', [f.id, !soft]); } if (a === 's2' && (f.id === 'voltage' || f.c.surges)) snd('buff'); if (b.spin) snd('fire'); break;
      case 'wall': { const x = f.x + a * 30, y = f.y - 90; fx.ring(x, y, 230, '#ffffff', 22); fx.burst('dust', 9, x, y, a > 0 ? Math.PI : 0, 8, 34, 42, '#b9b3cf', .02, 1.3); fx.burst('rock', 8, x, y, a > 0 ? Math.PI : 0, 11, 40, 9, '#5b4a5a', .6, 1.2); snd('rock'); this.bump(13); break; }
      case 'bounce': fx.ring(f.x, 0, 170, f.light, 18, .24, 7); fx.burst('dust', 7, f.x, -6, -Math.PI / 2, 7, 30, 34, '#b9b3cf', .02, 1.4); fx.crack(f.x, f.color, .7); snd('land', 1.6); this.bump(9); break;
      case 'fin': H.say(a.toUpperCase(), '', f.light, 58, 46, 196); snd('buff'); fx.ring(f.x, f.y - 100, 200, f.light, 20); break;
      case 'beat': snd('heavy'); if (f.id === 'voltage') for (let i = 0; i < 2; i++) fx.arc(f.x, f.y - 60 - i * 60, f.x - f.dir * 170, f.y - 40 - i * 70, f.light, 9); break;
      case 'finish': fx.star(a.x, a.y - 100, 330, f.color, f.light, 12); fx.ring(a.x, a.y - 100, 280, f.light, 26, 1, 11); fx.element(f.c.element, a.x, a.y - 100, f.dir > 0 ? 0 : Math.PI, 1, f.color, f.light); if (this.style !== 'off') this.cam.punch(.09); this.burst(f, a.x, a.y - 100, f.color, 6); break;
      case 'breaker': fx.ring(f.x, f.y - 100, 300, '#ffffff', 26, 1, 14); fx.star(f.x, f.y - 100, 300, f.color, '#ffffff', 12); snd('break'); this.bump(12); H.say('BREAK OUT', '', f.light, 40, 46, 196); break;
      case 'jump': snd('jump'); if (f.grounded || f.y > -20) fx.burst('dust', 4, f.x, -4, -Math.PI / 2, 3, 26, 26, '#b9b3cf', -.02, 1.5); else fx.ring(f.x, f.y, 60, f.light, 16, .3, 5); break;
      case 'land': snd('land', a); fx.burst('dust', 3 + a * 4, f.x, -4, -Math.PI / 2, 4 + a, 28, 28, '#b9b3cf', -.02, 1.5); if (a > 1) { this.bump(6); fx.ring(f.x, 0, 100, '#ffffff', 16, .22, 5); } break;
      case 'dash': snd('dash'); fx.burst('dust', 5, f.x, -6, f.dashDir > 0 ? Math.PI : 0, 6, 26, 26, '#b9b3cf', -.03, .5); fx.burst('streak', 4, f.x, f.y - 100, f.dashDir > 0 ? Math.PI : 0, 15, 14, 3, f.color, 0, .3); break;
      case 'deny': if (!quiet) snd('deny'); break;
      case 'cast': if (a === 'nova' || a === 'eclipse' || a === 'zero') this.domain?.on('cast'); if (a === 'nova' || b === 'nova') this.burst(f, f.x, f.y - 96, a === 'nova' ? '#ffb04a' : f.tint[0], 6); if (a === 'art') { snd('energy', [f.c.fam, 'cast', b === 'nova' || b === 'beam' || b === 'horizon' || b === 'comet']); if (b) this.domain?.on('cast'); } else snd(SND[a] || 'fire'); { const h = f.J.hF; fx.star(h[0], h[1], 190, f.tint[0], f.tint[1], 9); fx.ring(h[0], h[1], 80, f.tint[1], 14); } break;
      case 'pop': if (f.kind === 'art') { popArt(fx, f); fx.ring(f.x, f.y, f.r * 2, f.light, 14); snd('energy', [f.fam, 'pop']); break; } fx.burst('glow', 8, f.x, f.y, 0, 6, 20, 18, f.color, 0, 3.2); fx.ring(f.x, f.y, f.r * 2.2, f.light, 14); if (f.kind === 'shard' || f.kind === 'zero') { fx.burst('shard', f.kind === 'zero' ? 24 : 5, f.x, f.y, 0, 9, 30, 9, f.light, .4, 3.2); snd('ice'); } break;
      case 'clash': fx.star(f, a, 260, '#ffffff', '#ffffff', 11); fx.ring(f, a, 160, '#ffffff', 20); snd('block'); break;
      case 'door': fx.ring(f, a, 130, b.tint[1], 22, 2.2, 8); fx.star(f, a, 210, b.tint[0], b.tint[1], 12); fx.burst('streak', 6, f, a, 0, 9, 18, 3, b.tint[1], 0, 3.2); snd('blink'); break;
      case 'erupt': fx.erupt(f); if (f.kind === 'art') { snd('energy', [f.fam, 'land', f.big]); this.bump(f.big ? 9 : 5); if (f.big && f.form === 'fall' && !save.settings.reduced) this.flash = Math.max(this.flash, .16); break; } snd({ ice: 'ice', rock: 'rock', hands: 'hands', thunder: 'thunder' }[f.kind]); this.bump(f.kind === 'thunder' ? 9 : 5); if (f.kind === 'thunder' && !save.settings.reduced) this.flash = .3; break;
      case 'quake': if (this.domain?.f.mv?.ult) { this.domain.on('quake', f); if (f > 24 && this.domain.id === 'titan') this.burst(this.domain.f, this.domain.f.x, -20, '#ff8a2a', 7); } this.bump(f); snd('quake'); break;
      case 'vanish': fx.burst('smoke', 12, f, -90, 0, 6, 34, 58, b.color, -.03, 3.2); fx.ring(f, -90, 120, b.light, 16); snd('vanish'); break;
      case 'slip': { // the blow goes through where he was
        leave(f, a === 'back' ? 0 : -f.dir * .6); const seventh = f.id === 'target', l = f.tint[1]; snd('blink'); fx.burst('streak', 6, b, -104, a === 'behind' ? (f.x > b ? 0 : Math.PI) : Math.PI / 2, 24, 13, 3, l, 0, a === 'behind' ? .16 : 3.2);
        if (seventh) { fx.ring(b, -104, 128, f.color, 20, 1, 5); if (a === 'behind') fx.ring(f.x, 0, 120, f.color, 18, .22, 6); const y = -232 - (this.t % 3) * 16; fx.mark(30, (g, u) => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, (1 - u) * 2.4); H.text(g, 'READ', b, y - u * 26, 25, f.light, 'center', 6); }); } break; }
      case 'blink': fx.burst('streak', 5, f, -100, 0, 20, 12, 3, b.light, 0, 3.2); break;
      case 'ring': fx.ring(f, a, 190 * c, b.tint[1], 24); fx.star(f, a, 380, b.tint[0], b.tint[1], 12); if (b.c.fam) { fx.element(b.c.fam, f, a, 0, .8, b.tint[0], b.tint[1]); snd('energy', [b.c.fam, 'land', 1]); } break;
      case 'freeze': fx.burst('shard', 14, f.x, f.y - 90, 0, 8, 34, 11, '#dffaff', .3, 3.2); snd('ice'); break;
      case 'shatter': this.domain?.on('shatter', f); fx.burst('shard', 28, f.x, f.y - 90, 0, 16, 44, 15, '#dffaff', .5, 3.2); fx.ring(f.x, f.y - 90, 220, '#ffffff', 22); snd('break'); this.bump(12); break;
      case 'ult': H.cut = { f, name: a, t: m.cine?.len || 40, max: m.cine?.len || 40 }; this.domain = new Domain(f, save.settings.reduced, 84 - (m.cine?.len || 84)); snd('ult', f.id); if (!quiet) duck(.3, (m.cine?.len || 40) / 60 + .3, true); break;
      case 'release': this.domain?.on('release'); snd('release', f.id); break;
      case 'cue': this.cue(f, a, snd); break;
      case 'art': a.owner.c.stage?.(this, f, a, b, snd); break;
      case 'skid': fx.burst('dust', 5, f.x + f.dir * 26, -5, f.dir > 0 ? -.5 : Math.PI + .5, 6, 24, 24, '#b9b3cf', -.02, .6); snd('skid'); break;
      case 'round': if (m.cfg.goal) H.say(m.cfg.goal.toUpperCase(), '', '#ffffff', 74, 44, 210); else H.say(m.cfg.final && m.f[0].wins + m.f[1].wins === 2 ? 'FINAL ROUND' : m.f[0].wins === 1 && m.f[1].wins === 1 ? 'FINAL ROUND' : 'ROUND ' + f, m.cfg.label, '#ffffff', 58); snd('round', m.round); m.f.forEach(q => { q.trail.length = 0; q.ghosts.length = 0; dress(q); }); fx.clear(); break;
      case 'fight': H.say(m.cfg.goal ? 'BEGIN' : 'FIGHT!', '', '#ff3d5e', 34, m.cfg.goal ? 92 : 128); snd('fight'); break;
      case 'ko': if (b === 'ko') { H.say('K.O.', c ? 'PERFECT' : '', '#ff3d5e', 74, 140, 250); snd('ko'); if (!quiet) duck(.12, m.over ? 2.2 : 1.2, true); this.bump(m.over ? 20 : 14); const L = a; this.burst(f, L.x, L.y - 90, f.light, m.over ? 12 : 8); fx.ring(L.x, L.y - 90, 340, '#ffffff', 40, 1, 14); fx.star(L.x, L.y - 90, 560, '#ff8a1e', '#fff1c0', 18); } else if (b === 'goal') { H.say(m.winner === m.f[0] ? 'DONE' : 'NOT LIKE THIS', '', m.winner === m.f[0] ? '#ffe2a8' : '#ff8a9a', 84, 88); snd(m.winner === m.f[0] ? 'warm' : 'miss'); } else { H.say(b === 'time' ? 'TIME UP' : 'DRAW', '', '#ffffff', 90, 110); snd('round'); } break;
      case 'win': if (f) { H.msgs = []; H.victor = m.over ? m.cfg.label && m.f[0] === f ? m.cfg.label + ' won' : 'Match' : `Round ${m.round}`; if (!quiet) { if (m.over && m.cfg.p2.ai !== undefined && f.side) play('lose'); else if (m.over) play('theme', f.id); else play('enter', f.id); } } break;
    }
  }
  /** Light and sound for the scripted scenes. */
  cue(f, n, snd, phase = this.m?.phase) {
    const fx = this.fx, c = f.tint[0], l = f.tint[1], x = f.x, y = f.y, d = f.dir, up = -Math.PI / 2, h = f.J ? f.J.hF : [x, y - 100]; if (this.domain?.f === f) this.domain.on('cue', n); if (phase === 'intro' && !f.hailed) { f.hailed = 1; snd('enter', f.id); }
    if (f.c.cues?.[n]) { f.c.cues[n](this, f, snd); return; }
    switch (n) {
      case 'streak': fx.burst('streak', 12, x, -90, d > 0 ? 0 : Math.PI, 42, 18, 5, l, 0, .12); snd('blink'); break;
      case 'skid': fx.burst('dust', 9, x + d * 40, -5, d > 0 ? -.4 : Math.PI + .4, 10, 34, 34, '#b9b3cf', -.02, .5); fx.ring(x, -4, 200, l, 20, .2, 6); snd('skid'); break;
      case 'flick': fx.star(h[0], h[1], 120, c, l, 9); snd('shine', f.id); break;
      case 'slam': fx.ring(x, 0, 460, l, 34, .22, 12); fx.ring(x, 0, 250, '#ffffff', 22, .24, 8); fx.burst('dust', 18, x, -8, up, 9, 46, 48, '#b9b3cf', -.02, 1.5); fx.burst('rock', 12, x, -8, up, 14, 44, 12, '#5b4a5a', .7, 1); fx.crack(x, c, 1.5); this.bump(16); snd('quake'); break;
      case 'clank': case 'clap': fx.star(h[0], h[1], 190, c, l, 10); fx.burst('spark', 12, h[0], h[1], up, 12, 22, 3, l, .4, 1.6); snd(n === 'clap' ? 'fire' : 'armor'); break;
      case 'gate': fx.ring(x, -100, 190, l, 30, 1.7, 8); fx.star(x, -100, 260, c, l, 16); fx.burst('streak', 10, x, -100, up, 10, 26, 3, l, 0, .5); snd('blink'); break;
      case 'open': fx.ring(x, y - 100, 240, l, 26, 1.4, 9); fx.element(f.c.fam || f.c.element, x, y - 100, up, .8, c, l); this.bump(5); snd('energy', [f.c.fam, 'cast']); break;
      case 'seal': fx.star(h[0], h[1], 190, c, l, 12); fx.ring(h[0], h[1], 120, l, 18); fx.element(f.c.fam || f.c.element, h[0], h[1], d > 0 ? 0 : Math.PI, .4, c, l); this.bump(3); snd('energy', [f.c.fam, 'land']); break;
      case 'breath': fx.burst('dust', 3, x, -4, up, 2, 34, 28, '#b9b3cf', -.02, 1.5); fx.ring(x, 0, 120, c, 34, .2, 5); break;
      case 'wake': fx.star(f.J.head[0], f.J.head[1], 150, c, l, 11); snd('shine', f.id); break;
      case 'settle': fx.ring(x, 0, 220, l, 30, .22, 7); fx.burst('dust', 10, x, -5, up, 5, 44, 40, '#b9b3cf', -.02, 1.5); snd('land', 1); break;
      case 'stepon': fx.ring(x, 0, 80, l, 24, .2, 5); fx.element(f.c.fam || f.c.element, x, -8, up, .1, c, l); snd('step'); break;
      case 'puddle': fx.ring(x, 0, 230, c, 34, .2, 8); fx.burst('smoke', 12, x, -8, up, 4, 60, 70, c, -.03, 1.4); snd('hands'); break;
      case 'rattle': fx.burst('smoke', 4, x, -110, 0, 4, 26, 44, c, -.02, 3.2); snd('rattle'); break;
      case 'eyes': fx.star(f.J.head[0], f.J.head[1], 170, c, l, 12); snd('shine', f.id); break;
      case 'bolt': fx.erupt({ kind: 'thunder', x, r: 80, color: c, light: l }); for (let i = 0; i < 3; i++) fx.arcs.push({ a: [x + (i - 1) * 70, -720], b: [x, -40], c: i ? c : '#ffffff', life: 13, max: 13, w: i ? 4 : 8 }); if (!save.settings.reduced) this.flash = .3; this.bump(9); snd('thunder'); break;
      case 'jab': fx.star(x + d * 96, -118, 110, c, l, 6); fx.arc(x + d * 50, -118, x + d * 130, -112, l, 6); snd('light', f.id); break;
      case 'spark': for (let i = 0; i < 4; i++) fx.arc(h[0], h[1], h[0] + (Math.random() - .5) * 170, h[1] + (Math.random() - .5) * 170, l, 10); snd('bolt'); break;
      case 'mist': fx.burst('smoke', 10, x, -30, d > 0 ? 0 : Math.PI, 3, 70, 80, '#9fe9ff', -.004, 1.5); snd('shine', f.id); break;
      case 'step': fx.ring(x, 0, 74, l, 26, .2, 5); fx.burst('shard', 3, x, -4, up, 4, 24, 6, l, .25, 1.2); snd('step'); break;
      case 'bloom': fx.ring(x, y - 100, 210, l, 26, .5, 6); fx.burst('shard', 16, x, y - 110, 0, 8, 46, 9, l, .12, 3.2); snd('ice'); break;
      case 'rose': fx.star(h[0], h[1] - 14, 130, c, l, 16); fx.burst('shard', 7, h[0], h[1] - 10, up, 3, 40, 7, l, .05, 2); snd('shard'); break;
      case 'pyre': for (let i = 0; i < 10; i++) fx.burst('flame', 2, x, -20 - i * 34, up, 7, 34, 60, c, -.12, .5); fx.ring(x, 0, 200, l, 24, .22, 8); snd('fire'); break;
      case 'land': fx.burst('flame', 10, x, -6, up, 8, 30, 30, '#ff7a1e', -.1, 1.5); fx.ring(x, 0, 190, l, 20, .22, 7); fx.crack(x, c, .8); this.bump(6); snd('land', 1.4); break;
      case 'flare': fx.burst('flame', 26, x, y - 100, up, 13, 40, 44, '#ff6a1e', -.12, 3.2); fx.ring(x, y - 100, 270, l, 26); this.bump(5); snd('flare'); break;
      case 'thump': fx.ring(x, y - 130, 130, l, 14); fx.burst('dust', 3, x, -4, up, 3, 26, 26, '#b9b3cf', -.02, 1.5); this.bump(3); snd('thump'); break;
      case 'coil': fx.ring(x, 0, 260, l, 26, .22, 7); snd('coil', f.id); break;
      case 'press': this.bump(5); snd('thump'); break; case 'lift': this.bump(4); snd('rock'); break; case 'strike': this.bump(12); if (!save.settings.reduced) this.flash = .34; snd('thunder'); break;
      case 'surge': fx.ring(x, y - 110, 280, l, 24); snd('bolt'); break; case 'iris': snd('eclipse'); break; case 'mandala': snd('shine', f.id); break; case 'draw': snd('draw'); break; case 'collapse': fx.ring(h[0], h[1], 60, '#ffffff', 16); snd('collapse'); break; case 'split': snd('blink'); break;
    }
  }
  /** Called once after every simulation step. */
  step(m) {
    this.t++; for (const e of m.events) this.event(e, m); m.events.length = 0; const held = m.stop > 0 || m.cine, calm = save.settings.reduced; for (const f of m.f) stepLook(f, this.q > 0, held && m.cine?.who !== f);
    if (!m.cine) { for (const s of m.shots) if (this.q > 0 || s.age % 2) this.fx.shotTrail(s); }
    this.fx.step(); this.hud.step(m); if (!this.demo && this.t % 30 === 0) { const low = Math.min(...m.f.map(f => f.hp / f.maxHp)), last = m.f.every(f => f.wins === (m.cfg.rounds || 2) - 1) ? .3 : 0; heat(m.phase === 'fight' ? Math.min(1, last + (low < .25 ? .8 : low < .5 ? .5 : 0)) : 0); } this.aura(m); this.shake *= .86; if (this.shake < .3) this.shake = 0; this.flash *= .8; if (this.impact && --this.impact.t <= 0) this.impact = null; for (const f of m.f) if (f.stomp) { f.stomp = 0; if (this.q > 0) this.fx.burst('dust', 2, f.x, -4, -Math.PI / 2, 2, 22, 20, '#b9b3cf', -.02, 1.5); }
    if (this.domain && (m.stop <= 0 || m.cine) && !this.domain.step(m)) this.domain = null; this.cam.hold = !!this.domain && !this.domain.end;
    this.cam.step(m, this.style, this.free || (this.demo && !calm)); const fin = m.f.some(f => f.seq);
    this.dark += ((fin && !this.domain ? .42 : m.phase === 'ko' && m.how === 'ko' && m.pt < 60 ? .5 : 0) - this.dark) * .18;
  }
  aura(m) {
    const R = Math.random, fx = this.fx; if (this.q === 0) return; for (const f of m.f) { if (f.hidden || !f.J) continue; const e = f.c.element, P = f.c.fam && POWERS[f.c.fam], hot = f.mv?.kind === 'special' || f.buff > 0, p = hot ? .8 : .16, J = f.J, at = [J.hF, J.hB, J.head, J.kF, J.kB][Math.floor(R() * 5)]; if (R() > p) continue;
      if (P) { P.mote(fx, at[0], at[1], f.tint[0], f.tint[1]); continue; }
      if (e === 'fire') fx.add('flame', at[0], at[1], (R() - .5) * 1.4, -1.6 - R(), 24, 16, '#ff6a1e', -.05); else if (e === 'ice') { fx.add('smoke', J.x + (R() - .5) * 90, -6, (R() - .5), -.3, 40, 34, '#9fe9ff', -.004); if (R() < .4) fx.add('shard', at[0], at[1], 0, .6, 34, 4, f.light, .03); } else if (e === 'dark') fx.add('smoke', J.x + (R() - .5) * 60, J.y - 10 - R() * 60, -f.dir * R(), -.7, 40, 32, f.color, -.012); else if (e === 'volt') fx.add('spark', at[0], at[1], (R() - .5) * 7, (R() - .5) * 7, 9, 2.4, f.light, .1); else if (e === 'earth') { if (hot) fx.add('rock', J.x + (R() - .5) * 120, -2, 0, -3 - R() * 3, 28, 6, '#8a5a34', .12); else fx.add('glow', at[0], at[1], 0, -.8, 26, 9, f.color); } else fx.add('streak', J.x + (R() - .5) * 80, J.y - R() * 180, -f.dir * 3, 0, 14, 1.8, f.light); }
  }
  view(alpha) { const c = this.cam.at(alpha), s = this.shake, t = this.t; c.x += Math.sin(t * 2.1) * s * .7; c.y += Math.cos(t * 2.7) * s * .6; return c; }
  /** Set the canvas transform for something at (ox, oy) and scale z, tilted with the camera about the middle of the screen. */
  tf(v, ox, oy, z = 1) { const R = this.res, r = v.r || 0, s = 1 + Math.abs(r) * this.VW / VH, a = Math.cos(r) * s, b = Math.sin(r) * s, cx = this.VW / 2, cy = VH / 2, X = ox - cx, Y = oy - cy; this.g.setTransform(a * z * R, b * z * R, -b * z * R, a * z * R, (a * X - b * Y + cx) * R, (b * X + a * Y + cy) * R); }
  backdrop(v) {
    const g = this.g, VW = this.VW, S = this.arena; S.z = v.z; const A = S.A, t = this.t, k = this.q === 0 ? .35 : this.fx.level; if (this.domain?.covers) return k;
    // each layer rises with the camera in proportion to its depth, and the floor exactly as fast as the feet on it
    const rise = -v.y * v.z, sky = 592 * .28 * Math.max(0, v.z - 1), dy = p => Math.min(rise * (.3 + .7 * Math.min(1, p)), p < .1 ? sky : 1e9), F = S.layers.find(l => l.floor); let n = 0;
    if (rise > 24) { this.tf(v, VW / 2, 0); g.fillStyle = A.base || '#0b0716'; g.fillRect(-VW / 2, 560, VW, 160); }
    for (const L of S.layers) { if (L.front) continue; if (L.floor) { this.tf(v, VW / 2, dy(.42)); A.mid?.(g, S, t, v.x, VW, k); } this.tf(v, VW / 2, dy(L.p)); drawLayer(g, L, v.x, v.z, VW, S.res, L.warp && this.q > 0 ? t : 0); if (L.after) L.after(g, S, t, v.x, VW, k); if (n++ === 0) A.far?.(g, S, t, v.x, VW, k); }
    if (this.dark > .01) { this.tf(v, 0, 0); g.fillStyle = rgba('#05040f', this.dark); g.fillRect(-20, -20, VW + 40, VH + 40); } return k + (F ? 0 : 0);
  }
  draw(m, alpha) {
    const g = this.g, R = this.res, VW = this.VW, v = this.view(alpha), fx = this.fx, q = this.q, k = this.backdrop(v), T = this.t + alpha, D = this.domain, I = this.impact, X0 = VW / 2 - v.x * v.z, Y0 = FLOOR - v.y * v.z + 8, W3 = () => this.tf(v, X0, Y0, v.z);
    if (D) { this.tf(v, 0, 0); D.back(g, v, VW, T); } if (I) { this.tf(v, 0, 0); this.flat(g, I, v); }
    W3(); if (D && !I) D.world(g, T, m);
    const floor = (f, a = 1) => { if (f.hidden) return; const x = f.px + (f.x - f.px) * alpha, h = -f.y, w = Math.max(24, 74 - h * .13) * f.c.scale; g.globalAlpha = .55 * a; g.fillStyle = '#020108'; g.beginPath(); g.ellipse(x, 3, w, 9, 0, 0, 7); g.fill(); if (q > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * a; g.drawImage(glow(f.color), x - w * 2, -18, w * 4, 46); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; };
    if (q > 0 && !I) for (const f of m.f) if (f.J && !f.hidden && !f.sink) { g.save(); g.scale(1, -.42); g.translate(0, -8); const wet = this.arena.A.wet; g.globalCompositeOperation = 'lighter'; limbGlow(g, f, wet ? 30 : 34, this.arena.A.reflect * (wet ? .62 : 1.6), 2); if (wet) { g.globalCompositeOperation = 'source-over'; mirror(g, f, .6); } g.restore(); }
    if (!I) fx.under(g); m.f.forEach(f => floor(f)); const order = m.f[0].mv && !m.f[1].mv ? [m.f[1], m.f[0]] : m.f; if (!I) { for (const f of order) drawGhosts(g, f); fx.pillars(g, m.pillars, alpha, T); }
    for (const f of order) { const jolt = m.stop > 0 && f.flash > 0 && !save.settings.reduced ? (m.stop % 2 ? 1 : -1) * Math.min(7, 1 + m.stop * .7) : 0, own = jolt || f.sink > 0; if (own) { g.save(); if (f.sink > 0) { g.beginPath(); g.rect(f.x - 400, -900, 800, 903); g.clip(); } g.translate(jolt, f.sink || 0); } if (I) { silhouette(g, f, alpha, '#05060d'); } else { if (q > 0) drawTrail(g, f); drawFighter(g, f, alpha, q); } if (own) g.restore(); }
    if (!I) { if (D) D.near(g, T, m); fx.shots(g, m.shots, alpha, T); fx.zones(g, m.zones, alpha, T); fx.draw(g, alpha); if (this.coach?.boxes) this.bounds(g, m); }
    if (!I && !D?.covers) { this.tf(v, VW / 2, -v.y * .3); if (!D || D.k < .5) this.arena.A.front?.(g, this.arena, T, v.x, VW, D ? k * .4 : k); const F = this.arena.layers.find(l => l.front); if (F && (!D || D.k < .6)) { g.globalAlpha = D ? 1 - D.k : 1; drawLayer(g, F, v.x, v.z, VW, this.arena.res); g.globalAlpha = 1; } }
    if (D && !I) { this.tf(v, 0, 0); D.front(g, v, VW, T); }
    g.setTransform(R, 0, 0, R, 0, 0); if (this.flash > .02) { g.globalAlpha = Math.min(.8, this.flash); g.fillStyle = '#fff'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } if (this.cam.bars) this.bars(g, this.cam.bars); if (!this.demo && !this.bare) { this.hud.draw(g, m, this.cam.bars); if (this.coach && m.phase !== 'intro') this.hud.coach(g, m, this.coach); this.extra?.(g, m); }
  }
  bars(g, b) { const h = 52 * b; g.fillStyle = '#05060d'; g.fillRect(0, 0, this.VW, h); g.fillRect(0, VH - h, this.VW, h); }
  flat(g, I, v) { const VW = this.VW, x = (I.x - v.x) * v.z + VW / 2, y = (I.y - v.y) * v.z + FLOOR + 8; g.fillStyle = I.c; g.fillRect(-30, -30, VW + 60, VH + 60); g.save(); g.translate(x, y); g.rotate((I.max - I.t) * .02); const s = 1500, B = memo('burst', () => { const c = canvas(512, 512), q = c.getContext('2d'); q.translate(256, 256); q.fillStyle = '#ffffff'; for (let i = 0; i < 34; i++) { const a = i * Math.PI / 17 + Math.sin(i * 5.3) * .06, w = .016 + (i * 7 % 5) * .012, r = 40 + (i * 29) % 60; q.beginPath(); q.moveTo(Math.cos(a) * r, Math.sin(a) * r); q.arc(0, 0, 380, a - w, a + w); q.fill(); } return c; }); g.globalAlpha = .85; g.drawImage(B, -s, -s, s * 2, s * 2); g.restore(); g.globalAlpha = 1; }
  /** Training: body space in the fighter's colour, the hurt area dashed, active strikes in red. */
  bounds(g, m) {
    g.lineWidth = 2; for (const f of m.f) { if (f.hidden) continue; const E = f.ex, L = f.dir > 0 ? E[1] : E[0], Rr = f.dir > 0 ? E[0] : E[1], w = 25 * f.c.scale; g.globalAlpha = .16; g.fillStyle = f.color; g.fillRect(f.x - L, f.y - E[2], L + Rr, E[2] - Math.min(E[2], E[3])); g.globalAlpha = 1; g.strokeStyle = f.color; g.strokeRect(f.x - L, f.y - E[2], L + Rr, E[2] - Math.min(E[2], E[3])); g.setLineDash([7, 6]); g.strokeStyle = '#ffffff'; g.strokeRect(f.x - w, f.y - E[2], w * 2, E[2] - Math.max(0, Math.min(E[2], E[3]))); g.setLineDash([]);
      const mv = f.mv; if (mv?.box && mv.dmg) mv.hits.forEach((h, i) => { if (f.mt < h - 1 || f.mt > h + mv.a || !f.atk) return; const b = mv.box[Math.min(i, mv.box.length - 1)], s = f.c.scale, x0 = f.x + b[0] * s * f.dir, x1 = f.x + b[1] * s * f.dir; g.fillStyle = 'rgba(255,61,94,.3)'; g.strokeStyle = '#ff3d5e'; g.fillRect(Math.min(x0, x1), f.y - b[3] * s, Math.abs(x1 - x0), (b[3] - b[2]) * s); g.strokeRect(Math.min(x0, x1), f.y - b[3] * s, Math.abs(x1 - x0), (b[3] - b[2]) * s); }); }
    for (const s of m.shots) { g.strokeStyle = '#ff3d5e'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.stroke(); } for (const p of m.pillars) if (p.age >= p.delay && p.age < p.delay + p.on) { g.strokeStyle = '#ff3d5e'; g.strokeRect(p.x - p.r, -p.h, p.r * 2, p.h); }
  }
  /** Character select and results: big live fighters over a dimmed arena. */
  showcase(list, alpha) {
    const g = this.g, R = this.res, VW = this.VW, q = this.q, bare = !list.some(Boolean); this.dark += ((bare ? .12 : .55) - this.dark) * .12; this.domain = this.impact = null; this.backdrop({ x: Math.sin(this.t * .004) * 120, y: 0, z: 1.06, r: 0 }); list.forEach((f, i) => { if (!f) return; const X = VW * (f.at ?? (i ? .77 : .23)); g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = .5; const s = i ? -1 : 1, b = g.createLinearGradient(X - 210, 0, X + 210, 0); b.addColorStop(0, rgba(f.color, 0)); b.addColorStop(.5, rgba(f.color, .55)); b.addColorStop(1, rgba(f.color, 0)); g.fillStyle = b; g.beginPath(); g.moveTo(X - 120 + s * 90, 0); g.lineTo(X + 170 + s * 90, 0); g.lineTo(X + 120 - s * 90, 720); g.lineTo(X - 170 - s * 90, 720); g.fill(); g.globalAlpha = 1; const Z = f.zoom || 1.72, head = 500 + (f.J.head[1] - 58) * Z; f.drop = (f.drop || 0) + (Math.max(0, 26 - head) - (f.drop || 0)) * .12; g.setTransform(R * Z, 0, 0, R * Z, X * R, (500 + f.drop) * R); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(glow(f.color), -130, -22, 260, 48); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (this.star === f) this.fx.under(g); if (f.hidden) return; if (q > 0) drawGhosts(g, f); if (f.sink > 0) { g.save(); g.beginPath(); g.rect(f.x - 400, -900, 800, 903); g.clip(); g.translate(0, f.sink); drawFighter(g, f, alpha, q); g.restore(); } else drawFighter(g, f, alpha, q); if (this.star === f) this.fx.draw(g, alpha); });
    g.setTransform(R, 0, 0, R, 0, 0); if (this.swap > .01) { g.globalAlpha = this.swap; g.fillStyle = '#05060d'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; this.swap *= .84; }
  }
  showStep(list) { this.t++; for (const f of list) if (f) { f.t++; f.animate(); f.animT++; if (f.scene) { const c = direct(f); if (c) { this.star = f; this.cue(f, c, () => {}, 'show'); } } f.pickPose({ phase: f.cheer ? 'win' : '', winner: f, cine: null }); stepLook(f, this.q > 0); if (f.cheer > 1) f.cheer--; } this.fx.step(); this.shake = 0; }
}

// The stage for everything in the story that is not a fight: actors, props, a camera on rails, illustrations and
// captions, drawn over the same arenas with the same renderer.
import { drawLayer, FLOOR, VH } from './arenas.js';
import { drawFighter, limbGlow, mirror } from './rig.js';
import { glow, canvas } from './sprites.js';
import { rgba } from '../game/characters.js';
import { PROPS } from './props.js';
import { drawPlate, plate } from './plates.js';
import { save } from '../core/save.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
export class Stage {
  constructor(r) { this.r = r; this.actors = []; this.props = []; this.cam = { x: 0, y: 0, z: 1.2, r: 0 }; this.move = null; this.track = null; this.dim = 0; this.dimTo = 0; this.black = 1; this.blackTo = 0; this.blackV = .04; this.white = 0; this.plate = null; this.old = null; this.bars = 1; this.barsTo = 1; this.title = null; this.note = null; this.t = 0; this.marks = null; this.over = null; }
  set(id) { this.r.m = null; this.r.demo = true; this.r.coach = null; this.r.domain = this.r.impact = null; this.r.setArena(id); this.r.fx.clear(); this.r.dark = 0; this.place = id; }
  actor(k) { return this.actors.find(a => a.key === k); }
  prop(k) { return this.props.find(p => p.key === k); }
  cut(x, y, z, r = 0) { this.move = null; this.track = null; Object.assign(this.cam, { x, y, z, r }); }
  pan(n, x, y, z, r = 0) { this.track = null; this.move = { a: { ...this.cam }, b: { x, y, z, r }, t: 0, n: save.settings.reduced ? Math.min(n, 30) : n }; }
  show(name, len = 900) { if (name) plate(name); this.old = this.plate ? { ...this.plate, k: this.plate.k } : null; this.plate = name ? { name, t: 0, len, k: 0 } : null; }
  step() {
    const r = this.r; this.t++; r.t++; for (const a of this.actors) { a.step(); if (a.fadeN > 0) { a.alpha += (a.fadeTo - a.alpha) / a.fadeN--; } if (a.after2 && a.goal === null) { a.after2(); a.after2 = null; } } this.actors = this.actors.filter(a => !a.gone); r.fx.step(); r.shake *= .88; if (r.shake < .3) r.shake = 0;
    const m = this.move; if (m) { const u = soft(++m.t / m.n); for (const k of ['x', 'y', 'z', 'r']) this.cam[k] = m.a[k] + (m.b[k] - m.a[k]) * u; if (m.t >= m.n) this.move = null; } else if (this.track) { const a = this.actor(this.track); if (a) { const lim = this.lim ?? 620; this.cam.x += (clamp(a.x + a.dir * 70, -lim, lim) - this.cam.x) * .045; } }
    this.dim += (this.dimTo - this.dim) * .06; if (this.black !== this.blackTo) { this.black += Math.sign(this.blackTo - this.black) * Math.min(this.blackV, Math.abs(this.blackTo - this.black)); } this.white *= .93; this.bars += (this.barsTo - this.bars) * .1; if (this.plate) { this.plate.t++; this.plate.k = Math.min(1, this.plate.k + .028); if (this.plate.k >= 1) this.old = null; } else if (this.old) { this.old.k -= .032; this.old.t++; if (this.old.k <= 0) this.old = null; } for (const k of ['title', 'note']) if (this[k] && ++this[k].t > this[k].len) this[k] = null;
  }
  draw(alpha = 1) {
    const r = this.r, g = r.g, R = r.res, VW = r.VW, q = r.q, calm = save.settings.reduced, T = this.t, C = this.cam, full = this.plate?.k >= 1; g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (!full) {
      const drift = calm ? 0 : 1, v = { x: C.x + Math.sin(T * .011) * 5 * drift + (calm ? 0 : Math.sin(T * 2.1) * r.shake * .7), y: C.y + Math.cos(T * .009) * 2 * drift + (calm ? 0 : Math.cos(T * 2.7) * r.shake * .6), z: C.z, r: calm ? 0 : C.r }; r.dark = this.dim; const k = r.backdrop(v), X0 = VW / 2 - v.x * v.z, Y0 = FLOOR - v.y * v.z + 8, W = () => r.tf(v, X0, Y0, v.z); W();
      for (const p of this.props) if (!(p.z > 0)) this.item(g, p, T);
      const vis = this.actors.filter(f => f.alpha > .01 && !f.hidden); if (q > 0) for (const f of vis) { g.save(); g.globalAlpha = f.alpha; g.scale(1, -.42); g.translate(0, -8); const wet = r.arena.A.wet; g.globalCompositeOperation = 'lighter'; limbGlow(g, f, wet ? 30 : 34, r.arena.A.reflect * (wet ? .5 : 1.1) * f.alpha, 2); if (wet) { g.globalCompositeOperation = 'source-over'; mirror(g, f, .5 * f.alpha); } g.restore(); }
      r.fx.under(g); for (const f of vis) { const w = Math.max(24, 74 + f.y * .13) * f.c.scale; g.globalAlpha = .5 * f.alpha; g.fillStyle = '#020108'; g.beginPath(); g.ellipse(f.x, 3, w, 9, 0, 0, 7); g.fill(); if (q > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4 * f.alpha; g.drawImage(glow(f.color), f.x - w * 2, -18, w * 4, 46); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; }
      for (const f of vis) { if (f.alpha > .985) { if (f.tilt) { g.save(); g.translate(0, f.tilt); drawFighter(g, f, alpha, q); g.restore(); } else drawFighter(g, f, alpha, q); } else this.ghost(g, f, alpha, q, W); }
      for (const p of this.props) if (p.z > 0) this.item(g, p, T); this.over?.(g, W, v); W(); r.fx.draw(g, alpha); r.tf(v, VW / 2, -v.y * .3); r.arena.A.front?.(g, r.arena, T, v.x, VW, k); const F = r.arena.layers.find(l => l.front); if (F) drawLayer(g, F, v.x, v.z, VW, r.arena.res);
    }
    g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const p of [this.old, this.plate]) if (p) { g.save(); g.globalAlpha = p === this.old && this.plate ? 1 : clamp(p.k, 0, 1); if (g.globalAlpha < 1) { const L = this.layer(); L.g.setTransform(R, 0, 0, R, 0, 0); drawPlate(L.g, p.name, p.t, Math.min(1, p.t / p.len), VW, calm); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.c, 0, 0); } else drawPlate(g, p.name, p.t, Math.min(1, p.t / p.len), VW, calm); g.restore(); }
    if (this.white > .02) { g.globalAlpha = Math.min(.92, this.white); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } if (this.bars > .01) r.bars(g, this.bars); if (this.black > .004) { g.globalAlpha = Math.min(1, this.black); g.fillStyle = '#05060d'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } this.words(g, VW);
  }
  layer() { const r = this.r; if (!this.lay || this.lay.c.width !== r.cv.width || this.lay.c.height !== r.cv.height) { const c = canvas(r.cv.width, r.cv.height); this.lay = { c, g: c.getContext('2d') }; } const G = this.lay.g; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.clearRect(0, 0, this.lay.c.width, this.lay.c.height); return this.lay; }
  /** Somebody only partly here: drawn whole on a spare canvas, then laid in at their own opacity. */
  ghost(g, f, alpha, q, W) { const L = this.layer(), keep = this.r.g; this.r.g = L.g; W(); drawFighter(L.g, f, alpha, q); this.r.g = keep; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(f.alpha, 0, 1); g.drawImage(L.c, 0, 0); g.restore(); W(); }
  item(g, p, T) { if (p.a === 0) return; g.save(); g.globalAlpha = p.a ?? 1; g.translate(p.x, p.y || 0); g.scale((p.s || 1) * (p.d || 1), p.s || 1); if (p.rot) g.rotate(p.rot); if (p.hot) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .45 + .2 * Math.sin(T * .1); g.drawImage(glow('#ffe2a0'), -150, -230, 300, 300); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } PROPS[p.n](g, T, p); g.restore(); }
  words(g, VW) {
    const H = this.r.hud, fade = o => Math.min(1, o.t / 26, (o.len - o.t) / 30); if (this.title) { const o = this.title, a = fade(o), x = VW / 2; g.save(); g.globalAlpha = a * .62; const q = g.createLinearGradient(0, 220, 0, 480); q.addColorStop(0, 'rgba(5,6,13,0)'); q.addColorStop(.5, '#05060d'); q.addColorStop(1, 'rgba(5,6,13,0)'); g.fillStyle = q; g.fillRect(0, 220, VW, 260); g.globalAlpha = a; const w = Math.min(560, 60 + o.t * 14); g.fillStyle = '#ffe2a8'; g.beginPath(); g.moveTo(x - w / 2 + 14, 326); g.lineTo(x + w / 2 + 14, 326); g.lineTo(x + w / 2 + 8, 331); g.lineTo(x - w / 2 + 8, 331); g.fill(); H.text(g, o.a, x, 306, 26, '#ffe2a8'); H.text(g, o.b, x, 400, 62, '#ffffff', 'center', 8); g.restore(); }
    if (this.note) { const o = this.note; g.save(); g.globalAlpha = fade(o); g.fillStyle = '#ff3d5e'; g.fillRect(64, 88, 5, 42); H.text(g, o.a, 84, 106, 25, '#ffffff', 'left', 6); if (o.b) H.text(g, o.b, 84, 132, 15, '#c9cfe6', 'left', 5, '"Bahnschrift", "DIN Alternate", system-ui, sans-serif'); g.restore(); }
  }
}

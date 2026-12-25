// In-match HUD, announcer and cut-ins, drawn in the same canvas pass as the fight.
import { canvas, glow } from './sprites.js';
import { Fighter } from '../game/fighter.js';
import { P } from '../game/poses.js';
import { dress, stepLook, drawFighter } from './rig.js';
import { rgba, mix } from '../game/characters.js';
import { save } from '../core/save.js';
import { COMBOS } from '../game/combos.js';
import { steps, SPEEDS } from '../training.js';
import { keyName } from '../core/input.js';
const WORD = { light: 'Light', heavy: 'Heavy', special: 'Special', ult: 'Ultimate', dash: 'Dash', up: 'Jump', down: 'Guard' };
export const label = b => (document.body.classList.contains('touching') ? WORD[b] : keyName(save.settings.keys[0][b][0]));
export const capt = s => (s.key === 'dh' ? 'Launch' : s.btn.map(b => WORD[b]).join('+').replace('Guard+Special', 'G+Special'));
export const GLYPH = k => ({ up: '\u2191', dh: '\u2193H', s1: 'S', s2: '\u2193S', fin: 'U', ult: 'U', da: '\u2192L', cuts: 'U' }[k] || (/^(l|a)\d/.test(k) ? 'L' : 'H'));
const RANKS = [[22, 'UNREAL'], [16, 'BRILLIANT'], [11, 'FIERCE'], [7, 'SHARP']];
export const FONT = 'Collision, "Bahnschrift", "Arial Narrow", sans-serif';
export const UIF = '"Bahnschrift", "DIN Alternate", "Roboto Condensed", "Arial Narrow", system-ui, sans-serif';
const skew = (g, x, y, w, h, k = 10) => { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w - k, y + h); g.lineTo(x - k, y + h); g.closePath(); };
const still = { phase: '', cine: null };
/** Render a character portrait. zoom ~ size of the figure, fy = vertical focus. */
export function bust(id, skin, w, h, res, o = {}) {
  const c = canvas(w * res, h * res), g = c.getContext('2d'), f = new Fighter(id, o.side || 0, skin);
  const pose = P({ hy: 100, lean: .12, head: .04, hF: [20, -52], hB: [-22, -50], fF: [22, 0], fB: [-22, 0] }); f.stand(0, o.side ? -1 : 1, o.pose || pose); dress(f); for (let i = 0; i < 70; i++) stepLook(f, false);
  g.scale(res, res); const Z = o.zoom || 1.9;
  if (o.bg !== false) {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, mix(f.c.deep, f.color, .5)); q.addColorStop(.55, mix(f.c.deep, f.color, .18)); q.addColorStop(1, '#05060d'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = .75; g.drawImage(glow(f.color), w / 2 - w, h * .28 - w, w * 2, w * 2); g.globalAlpha = .35; g.strokeStyle = f.light; for (let i = 0; i < 16; i++) { const a = (i * 73) % w, b = (i * 131) % h; g.lineWidth = .6 + (i % 3) * .8; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 26 + i, b - 60 - i * 3); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  g.translate(w * (o.fx ?? .46), h * (o.fy ?? .4)); g.scale(Z, Z); g.translate(-f.J.head[0], -f.J.head[1]); drawFighter(g, f, 1, 2, true);
  if (o.fade) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, c.width, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.24, '#000'); q.addColorStop(.76, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); }
  return c;
}
export class Hud {
  setup(m, VW, res) {
    this.VW = VW; this.res = res; this.tc = new Map(); this.lc = {}; this.mg = canvas(1, 1).getContext('2d'); this.msgs = []; this.combo = [null, null]; this.cut = null; this.t = 0; this.bars = m.f.map(() => ({ shake: 0 })); const W = this.bw = Math.min(470, VW / 2 - 200);
    this.frames = m.f.map((f, i) => bust(f.id, f.skin, 92, 62, res, { side: i, zoom: .86, fy: .58, fx: i ? .54 : .46 })); 
    this.names = m.f.map((f, i) => (m.cfg['p' + (i + 1)].name || f.c.name).toUpperCase());
  }
  say(text, sub, color = '#ffffff', life = 70, size = 104, y = 300) { this.msgs = [{ y, text, sub, color, life, max: life, size }]; }
  step(m) { this.t++; for (const q of this.msgs) q.life--; this.msgs = this.msgs.filter(q => q.life > 0); if (this.cut && --this.cut.t <= 0) this.cut = null; m.f.forEach((f, i) => { const b = this.bars[i]; b.shake *= .8; if (f.combo > 1) { const c = this.combo[i]; const ch = f.chain, last = ch.length !== c?.route.length || !c; this.combo[i] = { n: f.combo, d: f.comboDmg, life: 62, pop: !c || c.n !== f.combo ? 9 : Math.max(0, c.pop - 1), route: last ? [...ch] : c.route, name: last ? COMBOS[f.id].find(q => q.route.filter(k => k !== 'up').join() === ch.join())?.name || '' : c.name, rank: RANKS.find(r => f.combo + new Set(ch).size >= r[0])?.[1] || '' }; } else if (this.combo[i] && --this.combo[i].life <= 0) this.combo[i] = null; }); }
  /** Outlined text is expensive to stroke, so each distinct string is drawn once and reused as an image. */
  text(g, s, x, y, size, col, al = 'center', stroke = 0, font = FONT) {
    size = Math.round(size); const k = s + '|' + size + col + stroke + font[1]; let t = this.tc.get(k);
    if (!t) {
      const R = this.res, m = this.mg; m.font = `${size}px ${font}`; const w = m.measureText(s).width, pad = stroke + size * .3 + 2, c = canvas((w + pad * 2) * R, size * 1.55 * R + stroke * 2), q = c.getContext('2d'); q.scale(R, R); q.font = m.font; const b = size * 1.1 + stroke / 2;
      if (stroke) { q.lineJoin = 'round'; q.lineWidth = stroke; q.strokeStyle = '#05060d'; q.strokeText(s, pad, b); } q.fillStyle = col; q.fillText(s, pad, b); t = { c, w, pad, b, W: c.width / R, H: c.height / R }; if (this.tc.size > 160) this.tc.delete(this.tc.keys().next().value); this.tc.set(k, t);
    }
    g.drawImage(t.c, x - t.pad - (al === 'center' ? t.w / 2 : al === 'right' ? t.w : 0), y - t.b, t.W, t.H);
  }
  /** Draw a mostly static HUD piece through a cached layer that is repainted only when key changes. */
  layer(g, id, key, x, y, w, h, paint) { let l = this.lc[id]; if (!l || l.key !== key) { const c = l?.c || canvas(w * this.res, h * this.res), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(this.res, 0, 0, this.res, -x * this.res, -y * this.res); paint(q); l = this.lc[id] = { c, key }; } g.drawImage(l.c, x, y, w, h); }
  draw(g, m, bars = 0) {
    const VW = this.VW, C = VW / 2, W = this.bw, quiet = m.phase === 'intro', away = Math.max(bars, this.hide ? 1 : 0), slide = m.round === 1 && m.phase === 'ready' ? Math.max(0, 1 - m.pt / 18) : 0, k = Math.min(1, away * 1.25 + slide);
    if (!quiet && k < 1) { g.save(); g.translate(0, -128 * k); this.top(g, m, C, W); g.restore(); g.save(); g.translate(0, 84 * k); if (!this.low) this.bottom(g, m); g.restore(); }
    if (!quiet) this.combos(g, m); if (quiet && m.introLen > 20) this.versus(g, m); if (this.cut) this.title(g); if (m.phase === 'win' && m.winner && this.victor) { const n = this.names[m.winner.side]; this.plate(g, m.winner, n.length > 12 ? n : n + ' WINS', this.victor, m.pt, 1, 684, 82); } this.announce(g); if (m.cfg.mode === 'training' && !quiet && k < .5) this.training(g, m); this.wipe(g, m);
  }
  /** A slash that covers the reset between rounds. */
  wipe(g, m) {
    const end = m.phase === 'win' && !m.over ? (m.pt - 100) / 12 : -1, start = m.phase === 'ready' && m.round > 1 ? m.pt / 14 : 2, VW = this.VW, S = 150; let a, b; if (end > 0) { const u = Math.min(1, end) ** 1.6; a = -S; b = -S + (VW + S * 3) * u; } else if (start < 1) { const u = 1 - (1 - start) ** 2; a = -S * 2 + (VW + S * 3) * u; b = VW + S * 2; } else return;
    const bar = (x0, x1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 + S, 0); g.lineTo(x1 + S, 0); g.lineTo(x1 - S * .3, 720); g.lineTo(x0 - S * .3, 720); g.fill(); }; bar(a - 26, b + 26, '#ff3d5e'); bar(a, b, '#05060d');
  }
  top(g, m, C, W) {
    const geo = i => { const x0 = i ? C + 74 : C - 74 - W, sw = W * .56; return { x0, k: i ? -9 : 9, px: i ? x0 + W + 12 : x0 - 104, sw, sx: i ? x0 : x0 + W - sw }; };
    this.layer(g, 'top', m.f.map(f => f.wins).join(), 0, 0, this.VW, 112, q => {
      m.f.forEach((f, i) => {
        const s = i ? 1 : -1, { x0, k, px, sw, sx } = geo(i); q.save(); skew(q, px, 20, 92, 58, i ? -7 : 7); q.save(); q.clip(); q.drawImage(this.frames[i], px - 2, 18, 96, 62); q.restore(); q.strokeStyle = f.color; q.lineWidth = 2.5; q.stroke(); q.restore();
        q.fillStyle = 'rgba(4,5,14,.86)'; skew(q, x0 - 3, 31, W + 6, 28, k * 28 / 26); q.fill(); q.strokeStyle = rgba(f.color, .8); q.lineWidth = 1.6; q.stroke(); q.fillStyle = 'rgba(4,5,14,.8)'; skew(q, sx, 66, sw, 6, k * 6 / 26); q.fill();
        this.text(q, this.names[i], i ? x0 + W : x0, 88, 17, '#ffffff', i ? 'right' : 'left', 5);
        if (m.cfg.rounds > 1) for (let n = 0; n < m.cfg.rounds; n++) { const won = n < f.wins; q.save(); q.translate(C + s * (92 + n * 24), 90); q.rotate(Math.PI / 4); q.fillStyle = won ? '#ffcf4a' : 'rgba(4,5,14,.8)'; q.fillRect(-6, -6, 12, 12); q.strokeStyle = won ? '#fff3c4' : 'rgba(255,255,255,.55)'; q.lineWidth = 1.8; q.strokeRect(-6, -6, 12, 12); q.restore(); }
      });
      q.fillStyle = 'rgba(4,5,14,.86)'; q.beginPath(); q.moveTo(C - 60, 22); q.lineTo(C + 60, 22); q.lineTo(C + 42, 74); q.lineTo(C - 42, 74); q.closePath(); q.fill(); q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 1.6; q.stroke();
    });
    m.f.forEach((f, i) => {
      const { x0, k, sw, sx } = geo(i), by = 34 + (this.bars[i].shake > .5 ? (Math.random() - .5) * this.bars[i].shake : 0), B = (x, w, y, h, c) => { if (w < .5) return; g.fillStyle = c; skew(g, x, y, w, h, k * h / 26); g.fill(); }, at = v => i ? [x0, W * v] : [x0 + W * (1 - v), W * v], hp = Math.max(0, f.hp / f.maxHp), gh = Math.max(hp, f.ghost / f.maxHp);
      if (gh > hp + .003) B(...at(gh), by, 22, '#ffffff'); if (!this['q' + i]) { const q = g.createLinearGradient(x0, 0, x0 + W, 0); q.addColorStop(i ? 0 : 1, f.light); q.addColorStop(i ? .35 : .65, f.color); q.addColorStop(i ? 1 : 0, mix(f.color, f.c.deep, .35)); this['q' + i] = q; } B(...at(hp), by, 22, hp < .22 && this.t % 16 < 8 ? '#ff4a4a' : this['q' + i]); B(...at(hp), by, 7, 'rgba(255,255,255,.28)');
      const st = f.stamina / f.sMax; B(i ? sx : sx + sw * (1 - st), sw * st, 66, 6, st < .25 ? '#ff5a5a' : '#d8e2f5');
    });
    const T = m.cfg.mode === 'training' || m.cfg.notime ? '--' : String(Math.ceil(m.clock / 60)).padStart(2, '0'), low = m.clock < 600 && m.cfg.mode !== 'training' && !m.cfg.goal; this.text(g, T, C - 1, 65, 40, low && this.t % 30 < 15 ? '#ff6a6a' : '#ffffff');
  }
  bottom(g, m) {
    m.f.forEach((f, i) => {
      const VW = this.VW, y = 676, n = Math.floor(f.energy / 100), X = v => i ? VW - v : v, full = n >= 3, segs = f.eMax / 100, sw = segs > 3 ? 234 / segs - 6 : 72, pulse = full && this.t % 20 < 10, ready = f.cd <= 0, seg = (q, k, v, c) => { const a = 112 + k * (sw + 6), w = sw; q.fillStyle = c; q.beginPath(); q.moveTo(X(a), y + 2); q.lineTo(X(a + w * v), y + 2); q.lineTo(X(a + w * v + 6), y + 22); q.lineTo(X(a + 6), y + 22); q.closePath(); q.fill(); };
      this.layer(g, 'b' + i, [n, pulse, ready].join(), i ? VW - 360 : 20, 648, 340, 56, q => {
        q.fillStyle = 'rgba(4,5,14,.82)'; q.beginPath(); q.moveTo(X(28), y - 22); q.lineTo(X(92), y - 22); q.lineTo(X(106), y + 24); q.lineTo(X(42), y + 24); q.closePath(); q.fill(); q.strokeStyle = f.color; q.lineWidth = 2.4; q.stroke(); this.text(q, String(n), X(66), y + 16, 36, pulse ? '#ffffff' : f.light); for (let k = 0; k < segs; k++) seg(q, k, 1, k < n ? (pulse ? '#ffffff' : f.color) : 'rgba(4,5,14,.8)');
        this.text(q, full ? 'Ultimate ready' : f.c.moves.s1.name, X(114), y - 11, 14, full ? f.light : ready ? '#ffffff' : '#aab0c4', i ? 'right' : 'left', 4, UIF); q.fillStyle = 'rgba(4,5,14,.8)'; q.fillRect(i ? X(114) - 130 : 114, y - 5, 130, 3);
      });
      if (n < segs && f.energy % 100 > 1) seg(g, n, f.energy / 100 - n, rgba(f.color, .5)); const v = 1 - f.cd / f.c.moves.s1.cd; g.fillStyle = ready ? f.light : f.color; g.fillRect(i ? X(114) - 130 * v : 114, y - 5, 130 * v, 3);
    });
  }
  combos(g, m) {
    this.combo.forEach((c, i) => {
      if (!c) return; const f = m.f[i], z = 1 + c.pop * .05, k = Math.min(1, c.life / 14), al = i ? 'right' : 'left', X = v => (i ? -v : v), o = c.n > 9 ? 106 : 64; g.save(); g.globalAlpha = k; g.translate(i ? this.VW - 44 : 44, 190);
      g.save(); g.scale(z, z); this.text(g, String(c.n), 0, 8, 72, f.light, al, 12); g.restore(); this.text(g, 'HITS', X(o), -16, 24, '#ffffff', al, 8); this.text(g, `${Math.round(c.d)} damage`, X(o), 7, 16, '#ffffff', al, 4, UIF);
      if (c.rank) this.text(g, c.rank, X(o + 74), -16, 24, f.light, al, 8);
      const R = c.route.slice(-9); R.forEach((q, n) => { const x = X(n * 30), last = n === R.length - 1; g.fillStyle = last ? f.color : 'rgba(4,5,14,.78)'; g.strokeStyle = rgba(f.color, .9); g.lineWidth = 1.6; g.beginPath(); g.rect(i ? x - 26 : x, 22, 26, 24); g.fill(); g.stroke(); this.text(g, GLYPH(q), x + (i ? -13 : 13), 39, 15, last ? '#05060d' : '#ffffff', 'center', 0, UIF); });
      if (c.name) this.text(g, c.name, 0, 72, 20, '#ffffff', al, 5, UIF); g.restore();
    });
  }
  announce(g) {
    for (const q of this.msgs) { const a = q.max - q.life, i = Math.min(1, a / 8), o = Math.min(1, q.life / 10), C = this.VW / 2, z = 1 + (1 - i) ** 2 * 1.3; g.save(); g.globalAlpha = i * o; g.translate(C, q.y); g.fillStyle = 'rgba(4,5,14,.62)'; const w = this.VW * i; g.beginPath(); g.moveTo(-w / 2, -q.size * .72); g.lineTo(w / 2, -q.size * .95); g.lineTo(w / 2, q.size * .3); g.lineTo(-w / 2, q.size * .52); g.closePath(); g.fill(); g.fillStyle = q.color === '#ffffff' ? '#ff3d5e' : q.color; g.beginPath(); g.moveTo(-w / 2, q.size * .52); g.lineTo(w / 2, q.size * .3); g.lineTo(w / 2, q.size * .3 + 4); g.lineTo(-w / 2, q.size * .52 + 5); g.closePath(); g.fill(); g.rotate(-.018); g.scale(z, z); this.text(g, q.text, 0, q.size * .16, q.size, q.color, 'center', 14); if (q.sub) this.text(g, q.sub, 0, q.size * .16 + 44, 25, '#ffffff', 'center', 6); g.restore(); }
  }
  /** A name plate that sweeps in along the bottom, used by entrances and ultimates. t = frames shown, o = opacity. */
  plate(g, f, name, sub, t, o, y = 690, big = 66) { if (this.low) y -= 86;
    const VW = this.VW, s = f.side ? -1 : 1, e = 1 - (1 - Math.min(1, t / 11)) ** 3, X = f.side ? VW - 56 : 56, size = Math.min(big, 900 / Math.max(8, name.length)), w = (name.length * size * .62 + 90) * e; g.save(); g.globalAlpha = o; g.fillStyle = 'rgba(4,5,14,.66)'; g.beginPath(); g.moveTo(f.side ? VW : 0, y - size * .86); g.lineTo(X + s * w + 26 * s, y - size * .86); g.lineTo(X + s * w - 6 * s, y + 20); g.lineTo(f.side ? VW : 0, y + 20); g.fill();
    g.fillStyle = f.color; g.beginPath(); g.moveTo(f.side ? VW : 0, y + 20); g.lineTo(X + s * w * 1.12, y + 20); g.lineTo(X + s * w * 1.12 - 6 * s, y + 26); g.lineTo(f.side ? VW : 0, y + 26); g.fill();
    g.beginPath(); if (f.side) g.rect(VW - w - 60, 0, w + 60, 720); else g.rect(0, 0, w + 60, 720); g.clip(); this.text(g, name, X - s * (1 - e) * 120, y, size, '#ffffff', f.side ? 'right' : 'left', 12); if (sub) this.text(g, sub, X + s * 4, y - size * 1.02, 20, f.light, f.side ? 'right' : 'left', 5, UIF); g.restore();
  }
  versus(g, m) {
    const t = m.pt, VW = this.VW, full = m.introLen > 100, at = full ? 148 : 8;
    if (full) m.f.forEach((f, i) => { const s = f.scene?.t ?? 99, u = s - 20, left = (i ? at : 74) - t; if (u > 0 && left > 0) this.plate(g, f, this.names[i], m.cfg['p' + (i + 1)].title || f.c.role, u, Math.min(1, left / 8)); });
    const v = t - at; if (v < 0) return; const e = 1 - (1 - Math.min(1, v / 12)) ** 3, o = Math.max(0, Math.min(1, (m.introLen - t) / 9)); g.save(); g.globalAlpha = o;
    m.f.forEach((f, i) => { const s = i ? 1 : -1, x = VW / 2 + s * (104 + (1 - e) * 760), y = i ? 292 : 232, w = s * VW * .6; g.fillStyle = 'rgba(4,5,14,.6)'; g.beginPath(); g.moveTo(x - s * 40, y - 62); g.lineTo(x + w, y - 62); g.lineTo(x + w, y + 14); g.lineTo(x - s * 62, y + 14); g.fill(); g.fillStyle = f.color; g.beginPath(); g.moveTo(x - s * 62, y + 14); g.lineTo(x + w, y + 14); g.lineTo(x + w, y + 20); g.lineTo(x - s * 64, y + 20); g.fill(); this.text(g, this.names[i], x, y, Math.min(66, 520 / this.names[i].length * 1.25), '#ffffff', i ? 'left' : 'right', 12); });
    const z = v > 9 ? 1 + Math.max(0, 1 - (v - 9) / 8) * 2.4 : 0; if (z) { g.translate(VW / 2, 262); g.rotate(-.05); g.scale(z, z); this.text(g, 'VS', 0, 22, 96, '#ff3d5e', 'center', 18); } g.restore();
  }
  /** The ultimate's name, set against the letterbox on its owner's side. */
  title(g) { const q = this.cut, a = q.max - q.t, d = q.max > 60 ? 14 : 2; if (a > d) this.plate(g, q.f, q.name.toUpperCase(), q.f.c.name, a - d, Math.min(1, q.t / 9)); }
  /** Training overlay: current objective with live progress, and the last buttons pressed. */
  coach(g, m, c) {
    const C = this.VW / 2, S = c.sc?.of === c.combo && c.sc.tch === document.body.className ? c.sc.S : (c.sc = { of: c.combo, tch: document.body.className, S: steps(c.id, c.combo.route).map(s => ({ t: s.btn.map(label).join('+'), c: capt(s) })) }).S, ws = S.map(s => Math.max(50, s.t.length * 11 + 18)), W = ws.reduce((a, b) => a + b + 8, -8), done = c.flash > 0, tch = document.body.classList.contains('touching'); let x = C - W / 2; const col = m.f[0].color; g.save(); if (tch) g.translate(0, 26);
    g.fillStyle = 'rgba(4,5,14,.74)'; skew(g, C - Math.max(W, 260) / 2 - 24, 112, Math.max(W, 260) + 48, 84, 12); g.fill(); this.text(g, c.combo.name + (c.cleared[c.combo.name] ? '  \u2713' : ''), C, 133, 18, done ? '#ffcf4a' : '#ffffff', 'center', 0, UIF);
    S.forEach((s, i) => { const on = done || i < c.prog, now = !done && i === c.prog; g.fillStyle = on ? col : 'rgba(255,255,255,.1)'; g.fillRect(x, 142, ws[i], 28); if (now) { g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(x, 142, ws[i], 28); } this.text(g, s.t, x + ws[i] / 2, 163, 17, on ? '#05060d' : '#ffffff', 'center', 0, UIF); if (s.c !== s.t) this.text(g, s.c, x + ws[i] / 2, 187, 12, '#c3c8dc', 'center', 0, UIF); x += ws[i] + 8; });
    if (c.noteT > 0) { g.globalAlpha = Math.min(1, c.noteT / 14); this.text(g, c.note, C, 244, 34, done ? '#ffcf4a' : '#ffffff', 'center', 8); g.globalAlpha = 1; } g.restore();
    if (c.log) c.history.forEach((h, i) => { if (tch && i > 2) return; const y = (tch ? 290 : 330) + i * 30, t = h.k.map(label).join('+'); g.globalAlpha = 1 - i * .09; g.fillStyle = 'rgba(4,5,14,.72)'; g.fillRect(24, y, 136, 26); this.text(g, t, 34, y + 19, 16, '#ffffff', 'left', 0, UIF); const p = c.history[i + 1]; if (p) this.text(g, Math.min(99, h.at - p.at) + 'f', 152, y + 18, 13, '#a9afc8', 'right', 0, UIF); g.globalAlpha = 1; });
    if (c.speed) this.text(g, Math.round(SPEEDS[c.speed] * 100) + '% speed', this.VW - 40, 640, 17, '#ffffff', 'right', 5, UIF);
  }
  training(g, m) { const f = m.f[0]; if (f.combo) this.lastC = [f.combo, f.comboDmg]; g.font = `600 17px ${UIF}`; g.textAlign = 'center'; g.fillStyle = 'rgba(4,5,14,.72)'; skew(g, this.VW / 2 - 150, 648, 300, 44, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(this.lastC ? `Last combo: ${this.lastC[0]} hits, ${this.lastC[1].toFixed(0)} damage` : 'Land a hit to see damage', this.VW / 2, 676); }
}

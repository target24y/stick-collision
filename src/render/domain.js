// Ultimate environments. While an ultimate runs, its owner's world replaces the arena's. The six share a clock and the
// drawing hooks below and nothing else: each is its own small set piece.
//   back(g)   behind the fighters, screen space (0..VW, 0..720)      world(g)  behind the fighters, stage space
//   front(g)  over the fighters, screen space                        k = how far it has opened, 0..1
import { glow, smoke, ring, shell, canvas, memo } from './sprites.js';
import { bolt, paths, solve, newJ } from './rig.js';
import { rgba, mix } from '../game/characters.js';
import { MADE, bakeWorld } from './worlds.js';
const TAU = Math.PI * 2, R = Math.random, H = 720, FL = 600, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out3 = u => 1 - (1 - clamp(u)) ** 3;
const add = g => g.globalCompositeOperation = 'lighter', over = g => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
const veil = (g, W, c, a) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; };
const spr = (g, s, x, y, w, h, a = 1) => { g.globalAlpha = a; g.drawImage(s, x - w / 2, y - h / 2, w, h); };
// ---- baked pieces ----
const lines = c => memo('dl' + c, () => { const q = canvas(1024, 360), g = q.getContext('2d'); for (let i = 0; i < 70; i++) { const x = (i * 377) % 1024, y = (i * 83.7) % 360, l = 90 + (i * 61) % 320, b = g.createLinearGradient(x, 0, x + l, 0); b.addColorStop(0, rgba(c, 0)); b.addColorStop(.75, rgba(i % 5 ? c : '#ffffff', .6)); b.addColorStop(1, rgba(c, 0)); g.fillStyle = b; for (const o of [0, -1024]) { g.save(); g.translate(o, 0); g.fillRect(x, y, l, .7 + (i % 4) * .8); g.restore(); } } return q; });
export const vignette = (c, inner = .35) => memo('dv' + c + inner, () => { const q = canvas(320, 180), g = q.getContext('2d'); g.scale(320, 180); const r = g.createRadialGradient(.5, .5, inner, .5, .5, .78); r.addColorStop(0, rgba(c, 0)); r.addColorStop(1, rgba(c, 1)); g.fillStyle = r; g.fillRect(0, 0, 1, 1); return q; });
const rock = i => memo('dr' + i, () => { const q = canvas(120, 120), g = q.getContext('2d'), P = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r = 34 + ((i * 37 + k * 53) % 22); P.push([60 + Math.cos(a) * r, 60 + Math.sin(a) * r * .8]); } const b = g.createLinearGradient(0, 20, 0, 110); b.addColorStop(0, '#4b2a1c'); b.addColorStop(1, '#0d0605'); g.fillStyle = b; g.strokeStyle = '#ff8a3a'; g.lineWidth = 3; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,170,90,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...P[1]); g.lineTo(58, 56); g.lineTo(...P[5]); g.moveTo(58, 56); g.lineTo(...P[3]); g.stroke(); return q; });
const corona = (c, l) => memo('dc' + c, () => { const q = canvas(512, 512), g = q.getContext('2d'); g.translate(256, 256); add(g); g.drawImage(glow(c), -256, -256, 512, 512); for (let i = 0; i < 90; i++) { const a = i * 2.399, r = 118 + ((i * 47) % 90); g.save(); g.rotate(a); const b = g.createLinearGradient(100, 0, r + 40, 0); b.addColorStop(0, rgba(l, .5)); b.addColorStop(1, rgba(c, 0)); g.fillStyle = b; g.beginPath(); g.moveTo(98, -5 - i % 7); g.lineTo(r + 40, 0); g.lineTo(98, 5 + i % 5); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over'; g.fillStyle = '#05010c'; g.beginPath(); g.arc(0, 0, 108, 0, TAU); g.fill(); g.strokeStyle = l; g.lineWidth = 3.5; g.stroke(); return q; });
const rays = c => memo('dy' + c, () => { const q = canvas(512, 512), g = q.getContext('2d'); g.translate(256, 256); for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + Math.sin(i * 7) * .08, w = .03 + (i % 4) * .017, b = g.createRadialGradient(0, 0, 10, 0, 0, 256); b.addColorStop(0, rgba(c, .55)); b.addColorStop(1, rgba(c, 0)); g.fillStyle = b; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a - w, a + w); g.fill(); } return q; });
const flake = () => memo('df', () => { const q = canvas(96, 96), g = q.getContext('2d'); g.translate(48, 48); g.strokeStyle = '#eafaff'; g.lineCap = 'round'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); for (const [y, l] of [[-18, 9], [-29, 7]]) { g.moveTo(-l, y - l * .7); g.lineTo(0, y); g.lineTo(l, y - l * .7); } g.stroke(); } return q; });
const rime = () => memo('dm', () => { const q = canvas(640, 360), g = q.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.lineCap = 'round'; const fern = (x, y, a, l, w, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = `rgba(214,246,255,${.25 + n * .16})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (n > 0) for (let i = 1; i < 5; i++) for (const d of [-1, 1]) fern(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + d * 1.05, l * .42 * (1 - i * .13), w * .6, n - 1); }; for (let i = 0; i < 46; i++) { const e = i % 4, u = r(), p = e === 0 ? [u * 640, 0] : e === 1 ? [u * 640, 360] : e === 2 ? [0, u * 360] : [640, u * 360], c = Math.atan2(180 - p[1], 320 - p[0]); fern(p[0], p[1], c + (r() - .5) * .9, 24 + r() * 56 * Math.abs(u - .5) * 2 + 14, 2, 2); } g.globalCompositeOperation = 'destination-over'; g.drawImage(vignette('#bdeeff', .46), 0, 0, 640, 360); return q; });
const spire = () => memo('ds', () => { const q = canvas(120, 400), g = q.getContext('2d'), b = g.createLinearGradient(0, 0, 0, 400); b.addColorStop(0, '#ffffff'); b.addColorStop(.25, '#8fe6ff'); b.addColorStop(1, 'rgba(12,52,86,.15)'); g.fillStyle = b; g.beginPath(); [[14, 400], [28, 110], [62, 0], [90, 130], [108, 400]].forEach(p => g.lineTo(...p)); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); [[28, 110], [62, 0], [56, 400], [30, 400]].forEach(p => g.lineTo(...p)); g.fill(); return q; });
const icebox = () => memo('db', () => { const q = canvas(240, 300), g = q.getContext('2d'), P = [[34, 292], [12, 170], [40, 62], [96, 10], [160, 22], [214, 84], [228, 190], [204, 292]], b = g.createLinearGradient(0, 0, 200, 300); b.addColorStop(0, 'rgba(240,253,255,.75)'); b.addColorStop(.4, 'rgba(130,220,250,.42)'); b.addColorStop(1, 'rgba(60,150,200,.6)'); g.fillStyle = b; g.strokeStyle = '#f2fdff'; g.lineWidth = 4; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.6; g.globalAlpha = .7; g.beginPath(); for (const [a, c] of [[1, 5], [2, 6], [3, 0], [4, 7], [2, 4]]) { g.moveTo(...P[a]); g.lineTo(...P[c]); } g.stroke(); return q; });
const MANDALA = (() => { const L = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = (r, o = 0) => [Math.cos(a) * r - Math.sin(a) * o, Math.sin(a) * r + Math.cos(a) * o]; L.push([p(26), p(210)], [p(70), p(112, 38)], [p(70), p(112, -38)], [p(116), p(156, 34)], [p(116), p(156, -34)], [p(160), p(186, 22)], [p(160), p(186, -22)], [p(70), [Math.cos(a + TAU / 6) * 70, Math.sin(a + TAU / 6) * 70]], [p(232, -60), p(232, 60)]); } return L; })();
const at = (v, W, x, y) => [(x - v.x) * v.z + W / 2, (y - v.y) * v.z + FL];

export const KIND = {
  // ---- Velocity Break: everything that is not him turns into motion ----
  phantom: {
    init(q) { q.cuts = []; q.copies = []; },
    hit(q, x, y) { const a = (q.cuts.length % 2 ? 1 : -1) * (.25 + R() * .75) + (R() < .3 ? 1.2 : 0); q.cuts.push({ x, y, a, t: 0, l: 300 + R() * 260 }); },
    release(q) { for (const c of q.cuts) c.t = 0; },
    back(g, q, v, W, t) {
      const k = q.k, c = q.c; veil(g, W, '#030a20', .82 * k); add(g); // bands of light sweep the set as if the lamps were passing at speed
      for (let i = 0; i < 4; i++) { const x = (((i * 430 - t * (15 + i * 7) * q.f.dir) % (W + 700)) + W + 700) % (W + 700) - 350; spr(g, glow(i % 2 ? '#1b5cff' : c), x, 330, 520, 1100, .2 * k); }
      const s = lines(c), X = (((-t * 46 * q.f.dir) % 1400) + 1400) % 1400; g.globalAlpha = .75 * k; g.drawImage(s, X - 1400, 0, 1400, H); g.drawImage(s, X, 0, 1400, H); over(g);
      g.fillStyle = '#020613'; g.globalAlpha = .7 * k; g.fillRect(0, FL, W, H - FL); g.globalAlpha = 1;
    },
    world(g, q, t) {
      const f = q.f, J = f.J, k = q.k; add(g); this.ribbons(g, q, t, 0);
      if (q.age > 58 && !f.seq) { const u = clamp((q.age - 58) / 22), p = paths(J, f.c.thick); g.fillStyle = q.c; for (let i = 1; i < 6; i++) for (const s of [1, -.6]) { g.save(); g.translate(f.dir * i * 58 * u * s, 0); g.globalAlpha = (.42 - i * .06) * u * (f.mv?.ult ? 1 : 0); g.fill(p.back); g.fill(p.body); g.restore(); } }
      for (const c of q.cuts) { c.t += .5; const a = Math.max(.16, 1 - c.t / 16) * k, w = 13 * Math.max(.18, 1 - c.t / 10); g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.globalAlpha = a; g.fillStyle = q.c; g.beginPath(); g.moveTo(-c.l, 0); g.quadraticCurveTo(0, -w * 1.7, c.l, 0); g.quadraticCurveTo(0, w * 1.7, -c.l, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-c.l * .9, 0); g.quadraticCurveTo(0, -w * .6, c.l * .9, 0); g.quadraticCurveTo(0, w * .6, -c.l * .9, 0); g.fill(); g.restore(); } over(g);
    },
    ribbons(g, q, t, near) { // three ribbons orbit him, passing behind and then in front
      const f = q.f, x = f.x, y = f.y - 96; for (let i = 0; i < 3; i++) { const ph = i * 2.1 + t * .085, w = 9 + i * 3, P = []; for (let j = 0; j <= 16; j++) { const u = j / 16, a = ph + u * 4.2, r = (90 + u * 250) * soft(q.k); P.push([x + Math.cos(a) * r, y + Math.sin(a * .9 + i) * 62 * (1 + u) - u * 20, Math.sin(a), 1 - u]); }
        g.fillStyle = i === 1 ? q.l : q.c; for (let j = 0; j < 16; j++) { const a = P[j], b = P[j + 1]; if (a[2] > 0 !== !!near) continue; g.globalAlpha = .75 * a[3] * q.k; g.beginPath(); g.moveTo(a[0], a[1] - w * a[3]); g.lineTo(b[0], b[1] - w * b[3]); g.lineTo(b[0], b[1] + w * b[3]); g.lineTo(a[0], a[1] + w * a[3]); g.fill(); } }
    },
    near(g, q, t) { add(g); this.ribbons(g, q, t, 1); over(g); }
  },
  // ---- Worldbreaker: weight. The air is pushed down, the ground lets go ----
  titan: {
    init(q) { q.rocks = Array.from({ length: 18 }, (_, i) => ({ x: (R() - .5) * 1200, y: 14, z: 26 + R() * 62, v: 0, a: R() * 6, i: i % 4, d: 20 + R() * 40, h: 90 + R() * 330 })); q.waves = []; q.fall = 0; },
    quake(q, p) { if (p < 20) return; q.fall = 1; for (let i = 0; i < 4; i++) q.waves.push({ t: -i * 7, r: 760 + i * 170 }); for (const r of q.rocks) r.v = -2 - R() * 6; },
    step(q) { for (const r of q.rocks) { if (q.fall) { r.v += .9; r.y = Math.min(20, r.y + r.v); r.a += .05; } else if (q.age > r.d) { r.y += (-r.h + Math.sin(q.age * .05 + r.a) * 9 - r.y) * .035; r.a += .008; } } for (const w of q.waves) w.t++; },
    back(g, q, v, W, t) {
      const k = q.k; veil(g, W, '#160702', .72 * k); add(g); spr(g, glow('#ff5a10'), W / 2, 640, W * 1.5, 760, .5 * k); over(g);
      const [x, y] = at(v, W, q.f.x, -80); if (!q.fall) { add(g); for (let i = 0; i < 5; i++) { const u = ((t * .016 + i / 5) % 1), r = 980 * (1 - u) ** 1.5 + 70; spr(g, ring('#ff9a4a'), x, y, r * 2, r * 1.15, u * .5 * k); } g.fillStyle = q.c; for (let i = 0; i < 16; i++) { const X = (i * 173) % W, Y = ((t * 26 + i * 211) % 980) - 200; g.globalAlpha = .16 * k; g.fillRect(X, Y, 2 + i % 3, 190); } over(g); }
      veil(g, W, '#000', 0); g.globalAlpha = .85 * k; g.drawImage(vignette('#0b0301', .3), 0, 0, W, H); g.globalAlpha = 1;
    },
    world(g, q) { for (const r of q.rocks) if (r.z < 60) this.rock(g, q, r); add(g); for (const w of q.waves) { if (w.t < 0 || w.t > 34) continue; const u = w.t / 34, r = w.r * out3(u); g.globalAlpha = (1 - u) * .9; g.drawImage(shell('#ff7a1f', '#ffe0a8'), q.f.x - r, -r * .62, r * 2, r * .7); g.drawImage(ring('#ffd9a8'), q.f.x - r, -r * .13, r * 2, r * .26); } over(g); },
    rock(g, q, r) { if (r.y > 12) return; const x = q.f.x + r.x; g.save(); g.translate(x, r.y - 20); g.rotate(r.a); g.globalAlpha = q.k; g.drawImage(rock(r.i), -r.z / 2, -r.z / 2, r.z, r.z); g.restore(); g.globalAlpha = 1; },
    near(g, q) { for (const r of q.rocks) if (r.z >= 60 && Math.abs(r.x) > 170) this.rock(g, q, r); }
  },
  // ---- Eclipse Dimension: the lights go out and the audience is him ----
  shadow: {
    cover: 1, init(q) { q.eyes = 0; q.S = [[-470, .8, 0], [-250, .62, 9], [30, .54, 15], [270, .64, 6], [500, .84, 12], [-640, 1.02, 20], [660, 1.04, 24]]; },
    back(g, q, v, W, t) {
      const [x, y] = at(v, W, q.f.x, -120), open = soft((q.age - 34) / 26) * (q.end ? q.k : q.from ? soft(q.k * 1.2) : 1), rad = open * W * 1.15; if (rad < 2) { veil(g, W, '#07020f', .55 * q.k); return; }
      veil(g, W, '#07020f', .55 * (1 - open) * q.k); g.save(); g.beginPath(); g.arc(x, y, rad, 0, TAU); g.clip(); g.drawImage(this.sky(), 0, 0, W, H); const sx = W / 2 - v.x * .06, sy = 224; add(g); g.save(); g.translate(sx, sy); g.rotate(t * .004); g.globalAlpha = 1; g.drawImage(corona('#a24bff', '#f0dcff'), -300, -300, 600, 600); g.restore(); over(g); g.fillStyle = '#04010a'; g.beginPath(); g.arc(sx, sy, 126, 0, TAU); g.fill();
      const p = paths(q.f.J, q.f.c.thick), [fx, fy] = [q.f.x, q.f.y]; // the others copy his every move, a little smaller, a little late
      q.S.forEach(([ox, s, d], i) => { const sh = q.age - 48 - d; if (sh < 0) return; const u = soft(sh / 16) * (q.end ? q.k : 1), X = W / 2 + ox - v.x * (.2 + s * .35), Y = 470 + s * 118; g.save(); g.translate(X, Y + (1 - u) * 60); g.scale((ox < 0 ? 1 : -1) * q.f.dir * s, s); g.translate(-fx, 0); g.globalAlpha = u; g.fillStyle = '#080213'; g.strokeStyle = '#7a35d8'; g.lineWidth = 6; for (const P of [p.back, p.body, p.arm]) { g.stroke(P); g.fill(P); } const h = q.f.J.head, b = Math.sin(q.age * .05 + i * 2) > .97 ? .15 : 1; g.fillStyle = '#fff'; g.globalAlpha = u; g.beginPath(); g.ellipse(h[0] + q.f.dir * 11, h[1], 9, 4.6 * b * soft((sh - 14) / 8), 0, 0, TAU); g.fill(); g.restore(); });
      g.fillStyle = '#0a0316'; g.globalAlpha = .9; g.fillRect(0, FL - 6, W, H); g.globalAlpha = 1; add(g); for (let i = 0; i < 6; i++) spr(g, smoke('#7a35d8'), ((i * 310 + t * (.8 + i * .2)) % (W + 400)) - 200, FL + 8 + (i % 3) * 22, 560, 110, .5); over(g); g.restore();
      if (open < 1 && open > 0) { add(g); g.strokeStyle = '#ecd2ff'; g.lineWidth = 9 * (1 - open) + 2; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.stroke(); over(g); }
    },
    sky() { return memo('dsky', () => { const q = canvas(640, 360), g = q.getContext('2d'), b = g.createLinearGradient(0, 0, 0, 360); b.addColorStop(0, '#0a0218'); b.addColorStop(.6, '#2c0a52'); b.addColorStop(.84, '#6a22a8'); b.addColorStop(1, '#12041f'); g.fillStyle = b; g.fillRect(0, 0, 640, 360); g.strokeStyle = 'rgba(200,140,255,.12)'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + i % 3; g.beginPath(); g.arc(320, 112, 92 + i * 34, 0, TAU); g.stroke(); } return q; }); }
  },
  // ---- Thunder Ascension: the sky comes down to meet him ----
  voltage: {
    init(q) { q.bolts = []; q.hot = 0; },
    cue(q, c) { if (c === 'strike') q.hot = 1; if (c === 'surge') q.surge = 1; },
    step(q, calm) { q.hot *= .93; if (q.surge) q.surge *= .96; for (const b of q.bolts) b.t--; q.bolts = q.bolts.filter(b => b.t > 0); if (q.age > 14 && !q.end && q.age % (calm ? 26 : 11) === 0) { const x = R() * 1280, P = [[x, 60 + R() * 60]]; while (P.at(-1)[1] < 560) { const l = P.at(-1); P.push([l[0] + (R() - .5) * 110, l[1] + 26 + R() * 44]); } q.bolts.push({ P, F: P.length > 5 ? [P[3], [P[3][0] + (R() - .5) * 240, P[3][1] + 90], [P[3][0] + (R() - .5) * 300, P[3][1] + 170]] : null, t: 11, x }); } },
    back(g, q, v, W, t) {
      const k = q.k; veil(g, W, '#05060f', .8 * k); add(g); for (const b of q.bolts) { const a = b.t / 11; spr(g, glow('#8a7a2a'), b.x, 90, 760, 340, a * .8 * k); g.lineJoin = 'round'; for (const P of [b.P, b.F]) if (P) for (const [w, c] of [[9, 'rgba(255,210,31,.22)'], [2.6, '#fffbd0']]) { g.globalAlpha = a * k; g.strokeStyle = c; g.lineWidth = P === b.F ? w * .6 : w; g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); } } over(g);
      const d = (1 - soft(k)) * -260; for (let i = 0; i < 9; i++) { const s = 560 + (i % 3) * 130, x = ((i * 290 + t * (1.1 + (i % 4) * .5)) % (W + 700)) - 350; spr(g, smoke(i % 3 === 1 ? '#3b3620' : '#10131f'), x, 50 + (i % 3) * 58 + d, s, s * .56, .95); } 
      const [x] = at(v, W, q.f.x, 0); if (q.hot > .03) { add(g); spr(g, glow('#ffe46a'), x, 300, 520 * q.hot + 130, 1500, q.hot); spr(g, glow('#ffffff'), x, 300, 150 * q.hot + 40, 1400, q.hot); over(g); }
      add(g); spr(g, glow('#ffd21f'), x, FL + 10, 900, 150, .45 * k); over(g);
    },
    world(g, q, t) { const f = q.f; if (!f.J || q.age < 40) return; add(g); const n = f.mv?.ult ? 4 : 2; for (let i = 0; i < n; i++) { const a = Math.floor(t / 3) + i * 7, x = f.x + ((a * 97) % 340 - 170); g.globalAlpha = .75 * q.k; bolt(g, i % 2 ? f.J.fF : f.J.hB, [x, 0], i % 2 ? '#fffbd0' : q.c, 2.6, 16, 6); } if (q.hot > .05) { g.globalAlpha = q.hot; bolt(g, [f.x + 40, -760], f.J.head, '#ffffff', 12, 40, 12); bolt(g, [f.x - 60, -760], f.J.head, q.c, 7, 60, 12); } over(g); },
    near(g, q, t) { const f = q.f; if (q.age < 40 || !f.J || !f.mv?.ult) return; add(g); const r = 150 + Math.sin(t * .4) * 8; spr(g, glow('#fffbd0'), f.J.chest[0], f.J.chest[1], r * 2, r * 2, .32 + q.hot * .6); over(g); }
  },
  // ---- Absolute Zero: nothing moves, not even the snow ----
  frost: {
    init(q) { q.fl = Array.from({ length: 46 }, () => [R(), R(), .4 + R(), R() * 6]); q.crack = null; },
    shatter(q, e) { q.crack = { x: e.x, y: e.y - 100, t: 0, L: Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU + R() * .3, P = [[0, 0]]; let r = 0; while (r < 620) { r += 50 + R() * 90; P.push([Math.cos(a + (R() - .5) * .22) * r, Math.sin(a + (R() - .5) * .22) * r]); } return P; }) }; },
    step(q) { if (q.crack) q.crack.t++; },
    back(g, q, v, W, t) {
      const k = q.k; veil(g, W, '#041a2c', .8 * k); add(g); spr(g, glow('#2a8ac0'), W / 2, 560, W * 1.4, 620, .5 * k); over(g);
      const up = q.f.mv?.ult || !q.end ? 1 : k; for (let i = 0; i < 11; i++) { const u = out3((q.age - 26 - i * 3.2) / 30) * up, h = (170 + (i * 97) % 210) * u, x = (i / 10) * (W + 160) - 80 - v.x * .22; if (h > 2) { g.globalAlpha = .62 * k; g.drawImage(spire(), x - 46, FL - h, 92, h); } } g.globalAlpha = 1;
      const [x, y] = at(v, W, q.f.x, -150), u = clamp((q.age - 28) / 40), fade = q.age > 100 ? Math.max(0, 1 - (q.age - 100) / 30) : 1; if (u > 0 && fade > 0) { add(g); g.save(); g.translate(x, y); g.rotate(t * .003); g.scale(1.25, 1.25); g.lineCap = 'round'; for (const [w, c, a] of [[7, '#2f9fd0', .5], [2, '#f2fdff', 1]]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a * k * fade; g.beginPath(); for (let i = 0; i < MANDALA.length; i++) { const p = MANDALA[i], z = clamp(u * 2.1 - (i % 9) * .13); if (z <= 0) continue; g.moveTo(p[0][0], p[0][1]); g.lineTo(p[0][0] + (p[1][0] - p[0][0]) * z, p[0][1] + (p[1][1] - p[0][1]) * z); } g.stroke(); } g.restore(); over(g); }
      const s = flake(), hold = Math.min(q.age, 40); for (const f of q.fl) { const z = 8 + f[2] * 16, X = ((f[0] * (W + 80) - v.x * f[2] * .5) % (W + 80) + W + 80) % (W + 80) - 40, Y = f[1] * 640 + hold * f[2] * 1.4; g.save(); g.translate(X, Y); g.rotate(f[3] + hold * .02 * f[2]); g.globalAlpha = .75 * k; g.drawImage(s, -z / 2, -z / 2, z, z); g.restore(); } g.globalAlpha = 1;
    },
    near(g, q, t, m) { const e = m.foe(q.f); if (e.state === 'frozen') { const u = out3(e.t / 8), s = e.c.scale * u; g.globalAlpha = .92; g.drawImage(icebox(), e.x - 105 * s, 8 - 250 * s, 210 * s, 250 * s); g.globalAlpha = 1; } const c = q.crack; if (c && c.t < 26) { add(g); g.strokeStyle = '#eafcff'; g.lineJoin = 'bevel'; const u = clamp(c.t / 5); for (const [w, a] of [[5, .4], [1.8, 1]]) { g.lineWidth = w; g.globalAlpha = a * (1 - c.t / 26); g.beginPath(); for (const P of c.L) for (let i = 0; i < Math.ceil(P.length * u); i++) i ? g.lineTo(c.x + P[i][0], c.y + P[i][1]) : g.moveTo(c.x, c.y); g.stroke(); } over(g); } },
    front(g, q, v, W) { const u = soft((q.age - 20) / 50) * q.k; if (u > .01) { const z = 1.25 - u * .25; g.globalAlpha = u * .85; g.drawImage(rime(), W / 2 - W * z / 2, 360 - 360 * z, W * z, H * z); g.globalAlpha = 1; } }
  },
  // ---- Supernova: draw the whole room in, hold it, let go ----
  inferno: {
    init(q) { q.e = Array.from({ length: 44 }, () => [R() * TAU, R(), .6 + R() * .8]); q.rings = []; },
    release() {}, cue(q, c) { if (c === 'collapse') q.fallIn = q.age; }, cast(q) { q.nova = q.age; for (let i = 0; i < 5; i++) q.rings.push({ t: -i * 5 }); }, step(q) { for (const r of q.rings) r.t++; },
    size(q) { if (q.nova !== undefined) return 0; const u = soft((q.age - 8) / 60); return q.fallIn && q.age > q.fallIn ? u * Math.max(.22, 1 - (q.age - q.fallIn) / 13) : u; },
    back(g, q, v, W, t) {
      const k = q.k, z = this.size(q), n = q.nova === undefined ? 0 : clamp(1 - (q.age - q.nova) / 46), J = q.f.J, h = J && !n, [x, y] = at(v, W, h ? (J.hF[0] + J.hB[0]) / 2 + q.f.dir * 8 : q.f.x, h ? (J.hF[1] + J.hB[1]) / 2 : -96); veil(g, W, n ? '#5a1204' : '#140302', (n ? .8 : .7) * k); add(g); spr(g, glow('#ff4a12'), x, y, W * (.9 + z * .5 + n), 900 + n * 500, (.4 * z + n * .9) * k);
      g.save(); g.translate(x, y); g.rotate(t * .006); g.globalAlpha = (.3 + z * .5 + n * .6) * k; const s = 900 + n * 900; g.drawImage(rays('#ff9a3a'), -s, -s, s * 2, s * 2); g.rotate(-t * .013); g.globalAlpha *= .6; g.drawImage(rays('#ffd27a'), -s * .7, -s * .7, s * 1.4, s * 1.4); g.restore(); over(g); g.globalAlpha = .7 * k * (1 - n); g.drawImage(vignette('#0c0101', .3), 0, 0, W, H); g.globalAlpha = 1;
    },
    world(g, q, t) { const f = q.f, z = this.size(q), J = f.J; if (!J) return; const x = (J.hF[0] + J.hB[0]) / 2, y = (J.hF[1] + J.hB[1]) / 2, G = glow('#ff7a2a'); add(g); // embers spiral towards the hands
      if (q.nova === undefined && !q.end) for (const e of q.e) { const u = (e[1] + t * .011 * e[2]) % 1, r = 560 * (1 - u) ** 1.7 + 6, a = e[0] + u * 5, w = 6 + 15 * (1 - u); g.globalAlpha = Math.min(1, u * 3) * q.k * .9; g.drawImage(G, x + Math.cos(a) * r - w, y + Math.sin(a) * r * .72 - w, w * 2, w * 2); } over(g); },
    near(g, q, t) { const f = q.f, z = this.size(q), J = f.J; if (!J) return; const x = (J.hF[0] + J.hB[0]) / 2 + f.dir * 8, y = (J.hF[1] + J.hB[1]) / 2; if (z > .01) { const r = 86 * z + Math.sin(t * .7) * 3; add(g); spr(g, glow('#ff5a1e'), x, y, r * 6, r * 6, .8); spr(g, glow('#ffc04a'), x, y, r * 3.6, r * 3.6, 1); const G = glow('#ffd98a'), s = shell('#ff5a14', '#ffe9b0'), w = r * .78; for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(t * (.021 + i * .013) * (i % 2 ? -1 : 1) + i * 2); g.globalAlpha = .75; g.drawImage(s, -w * (1.02 + i * .05), -w * (.9 - i * .07), w * (2.04 + i * .1), w * (1.8 - i * .14)); g.restore(); } for (let i = 0; i < 5; i++) { const a = t * .05 + i * TAU / 5, l = r * (.62 + .3 * Math.sin(t * .13 + i * 2.1)); spr(g, G, x + Math.cos(a) * l, y + Math.sin(a) * l * .8, r * .7, r * .7, .7); } spr(g, glow('#ffffff'), x, y, r * 1.5, r * 1.5, 1); over(g); }
      add(g); for (const r of q.rings) { if (r.t < 0 || r.t > 40) continue; const u = r.t / 40, z = 760 * out3(u); g.globalAlpha = (1 - u); g.drawImage(ring(r === q.rings[0] ? '#ffffff' : '#ffb04a'), f.x - z, f.y - 96 - z * .55, z * 2, z * 1.1); } over(g); }
  }
};
export class Domain {
  constructor(f, calm, from = 0) { this.f = f; this.id = f.id; this.K = KIND[f.id] || MADE; this.c = f.color; this.l = f.light; this.k = 0; this.age = from; this.from = from; this.end = false; this.calm = calm; this.K.init(this); }
  /** Owner still busy with it? Projectiles, pillars and zones keep the world open until they are spent. */
  live(m) { const f = this.f, o = q => q.owner === f && (q.key === 'ult' || q.kind === 'shatter' || q.kind === 'eclipse' || q.kind === 'nova'); return m.cine?.who === f || !!f.mv?.ult || !!f.seq?.cuts || m.shots.some(o) || m.pillars.some(o) || m.zones.some(o); }
  on(name, ...a) { this.K[name]?.(this, ...a); }
  step(m) { this.age++; if (!this.end && (!this.live(m) || m.phase !== 'fight')) this.end = true; this.k += ((this.end ? 0 : 1) - this.k) * (this.end ? .07 : .09); if (!this.end && this.k > .985) this.k = 1; this.K.step?.(this, this.calm); return !(this.end && this.k < .02); }
  get covers() { return !!this.K.cover && !this.end && this.age > 62 && this.k > .97; }
  back(g, v, W, t) { this.K.back?.(g, this, v, W, t); over(g); } world(g, t, m) { this.K.world?.(g, this, t, m); over(g); } near(g, t, m) { this.K.near?.(g, this, t, m); over(g); } front(g, v, W, t) { this.K.front?.(g, this, v, W, t); over(g); }
}
/** Paint every baked piece once, so no ultimate has to build artwork in the middle of a fight. */
export function bakeDomains(ids, list = []) { for (const f of list) if (f.c.spec) bakeWorld(f); for (const id of ids) { KIND[id]?.bake?.(); if (id === 'phantom') lines('#2f9bff'); if (id === 'titan') for (let i = 0; i < 4; i++) rock(i); if (id === 'shadow') { corona('#a24bff', '#f0dcff'); KIND.shadow.sky(); } if (id === 'frost') { flake(); rime(); spire(); icebox(); } if (id === 'inferno') { rays('#ff9a3a'); rays('#ffd27a'); } } vignette('#0b0301', .3); vignette('#0c0101', .3); vignette('#000000', .3); }
export { mix, solve, newJ };

// Generates "Collision", the game's own display typeface, from centre-line strokes.
// Zero dependencies: writes a TrueType file by hand. Run: npm run font
import { writeFileSync } from 'node:fs';
const S = 100, HALF = 86, SHEAR = 0.2, GAP = 95;
const O = '1.5,0 0,1.5 0,6.5 1.5,8 3.5,8 5,6.5 5,1.5 3.5,0 1.5,0';
const P = '0,0 0,8 3.7,8 5,6.7 5,4.7 3.7,3.4 0,3.4';
const G = {
  A: '0,0 0,6.5 1.5,8 5,8 5,0;0,3.2 5,3.2', B: '0,0 0,8 3.9,8 5,6.9 5,5.2 4,4.2 5,3.2 5,1.1 3.9,0 0,0;0,4.2 4,4.2',
  C: '5,8 1.5,8 0,6.5 0,1.5 1.5,0 5,0', D: '0,0 0,8 3.5,8 5,6.5 5,1.5 3.5,0 0,0', E: '4.8,8 0,8 0,0 4.8,0;0,4 4.2,4',
  F: '4.8,8 0,8 0,0;0,4 4.2,4', G: '5,8 1.5,8 0,6.5 0,1.5 1.5,0 5,0 5,4 2.8,4', H: '0,0 0,8;5,0 5,8;0,4 5,4', I: '0,0 0,8',
  J: '4.5,8 4.5,1.5 3,0 1.4,0 0,1.4 0,2.2', K: '0,0 0,8;5,8 1.2,4 5,0;0,4 1.2,4', L: '0,8 0,0 3.9,0', M: '0,0 0,8 3.1,4 6.2,8 6.2,0',
  N: '0,0 0,8 5,0 5,8', O, P, Q: O + ';3,2.4 5.4,-0.6', R: P + ';2.4,3.4 5,0', S: '5,8 1.3,8 0,6.8 0,5.2 1.2,4.1 3.8,4.1 5,3 5,1.2 3.7,0 0,0',
  T: '0,8 5.4,8;2.7,8 2.7,0', U: '0,8 0,1.5 1.5,0 3.5,0 5,1.5 5,8', V: '0,8 2.7,0 5.4,8', W: '0,8 1.5,0 3.4,5.2 5.3,0 6.8,8',
  X: '0,0 5.2,8;0,8 5.2,0', Y: '0,8 2.7,3.8 5.4,8;2.7,3.8 2.7,0', Z: '0,8 5,8 0,0 5,0',
  0: O, 1: '0,6.6 1.6,8 1.6,0', 2: '0,8 3.7,8 5,6.8 5,5.2 3.8,4.1 1.2,4.1 0,3 0,0 5,0', 3: '0,8 3.8,8 5,6.9 5,5.2 4,4.1 5,3 5,1.1 3.8,0 0,0;1.4,4.1 4,4.1',
  4: '3.9,0 3.9,8 0,2.4 5.4,2.4', 5: '5,8 0,8 0,4.6 3.7,4.6 5,3.4 5,1.2 3.7,0 0,0', 6: '4.8,8 1.5,8 0,6.5 0,1.2 1.3,0 3.7,0 5,1.2 5,3.3 3.7,4.5 0,4.5',
  7: '0,8 5,8 1.8,0', 8: '1.2,4.1 0,5.2 0,6.8 1.3,8 3.7,8 5,6.8 5,5.2 3.8,4.1 1.2,4.1 0,3 0,1.2 1.3,0 3.7,0 5,1.2 5,3 3.8,4.1', 9: '0.2,0 3.5,0 5,1.5 5,6.8 3.7,8 1.3,8 0,6.8 0,4.7 1.3,3.5 5,3.5',
  ':': '0,0.7 0,2.1;0,5 0,6.4', '.': '0,0 0,1', ',': '0.4,0.5 0,-1.2', '!': '0,2.8 0,8;0,0 0,0.5', '-': '0,4 3,4', '+': '0,4 4.4,4;2.2,1.8 2.2,6.2',
  '/': '0,-0.4 3.6,8.4', "'": '0,6.4 0,8', '%': '0,0 5.4,8;0.4,7 0.4,7.6;5,0.4 5,1', '?': '0,8 3.6,8 5,6.8 5,5.2 2.4,3.8 2.4,2.8;2.4,0 2.4,0.5',
  '&': '5.4,0 0.8,5.8 0.8,7 1.8,8 3,8 3.9,7 3.9,6 0,3 0,1.2 1.2,0 3,0 5.2,3', '(': '1.6,9 0,7.2 0,0.8 1.6,-1', ')': '0,9 1.6,7.2 1.6,0.8 0,-1', ' ': ''
};
const glyphs = [{ ch: null, c: [], adv: 500 }];
for (const [ch, def] of Object.entries(G)) {
  const contours = []; let maxX = 0;
  if (def) for (const poly of def.split(';')) {
    const pts = poly.trim().split(' ').map(p => p.split(',').map(v => +v * S));
    pts.forEach(p => maxX = Math.max(maxX, p[0]));
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * HALF, ny = dx / l * HALF;
      contours.push([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
    }
    const closed = pts.length > 2 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1];
    for (let i = closed ? 0 : 1; i < pts.length - 1; i++) {
      const c = []; for (let k = 0; k < 8; k++) { const a = -(k + .5) * Math.PI / 4, r = HALF * 1.0823; c.push([pts[i][0] + Math.cos(a) * r, pts[i][1] + Math.sin(a) * r]); }
      contours.push(c);
    }
  }
  // place, thicken-safe side bearing, shear
  const c = contours.map(k => k.map(([x, y]) => { const X = x + HALF + GAP / 2, Y = y + HALF; return [Math.round(X + (Y - 400) * SHEAR), Math.round(Y)]; }));
  glyphs.push({ ch, c, adv: ch === ' ' ? 420 : Math.round(maxX + HALF * 2 + GAP) });
}
const u16 = v => [(v >> 8) & 255, v & 255], u32 = v => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], tag = s => [...s].map(c => c.charCodeAt(0));
const glyf = [], loca = [0]; let maxPts = 0, maxC = 0; const bb = [1e9, 1e9, -1e9, -1e9];
for (const g of glyphs) {
  if (g.c.length) {
    const all = g.c.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    g.b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    [0, 1].forEach(i => bb[i] = Math.min(bb[i], g.b[i])); [2, 3].forEach(i => bb[i] = Math.max(bb[i], g.b[i]));
    maxPts = Math.max(maxPts, all.length); maxC = Math.max(maxC, g.c.length);
    glyf.push(...u16(g.c.length), ...g.b.flatMap(u16)); let e = -1;
    for (const k of g.c) { e += k.length; glyf.push(...u16(e)); }
    glyf.push(0, 0, ...all.map((_, i) => i ? 1 : 0x41));
    let p = 0; for (const v of xs) { glyf.push(...u16(v - p)); p = v; } p = 0; for (const v of ys) { glyf.push(...u16(v - p)); p = v; }
    while (glyf.length % 4) glyf.push(0);
  }
  loca.push(glyf.length);
}
const map = new Map(); glyphs.forEach((g, i) => { if (g.ch !== null) { map.set(g.ch.charCodeAt(0), i); if (/[A-Z]/.test(g.ch)) map.set(g.ch.toLowerCase().charCodeAt(0), i); } });
const codes = [...map.keys()].sort((a, b) => a - b), seg = codes.length + 1, sr = 2 * 2 ** Math.floor(Math.log2(seg));
const sub = [...u16(4), ...u16(16 + seg * 8), 0, 0, ...u16(seg * 2), ...u16(sr), ...u16(Math.log2(sr / 2)), ...u16(seg * 2 - sr), ...codes.flatMap(u16), 255, 255, 0, 0, ...codes.flatMap(u16), 255, 255,
  ...codes.flatMap(c => u16(map.get(c) - c)), 0, 1, ...Array(seg * 2).fill(0)];
const UPM = 1150, ASC = 1080, DSC = -170, N = glyphs.length, advMax = Math.max(...glyphs.map(g => g.adv));
const nameStr = { 1: 'Collision', 2: 'Regular', 3: 'Collision 1.0', 4: 'Collision', 5: 'Version 1.0', 6: 'Collision-Regular' };
const recs = [], strs = []; for (const [id, s] of Object.entries(nameStr)) { recs.push(...u16(3), ...u16(1), ...u16(0x409), ...u16(+id), ...u16(s.length * 2), ...u16(strs.length)); strs.push(...[...s].flatMap(c => u16(c.charCodeAt(0)))); }
const T = {
  'OS/2': [...u16(4), ...u16(600), ...u16(800), ...u16(5), 0, 0, ...Array(10).fill(u16(100)).flat(), 0, 0, ...Array(10).fill(0), ...u32(1), ...u32(0), ...u32(0), ...u32(0), ...tag('STCK'), ...u16(0x40), ...u16(32), ...u16(122), ...u16(ASC), ...u16(DSC), ...u16(0), ...u16(ASC), ...u16(-DSC), ...u32(1), ...u32(0), ...u16(970), ...u16(970), 0, 0, ...u16(32), ...u16(1)],
  cmap: [0, 0, ...u16(1), ...u16(3), ...u16(1), ...u32(12), ...sub], glyf,
  head: [...u32(0x10000), ...u32(0x10000), ...u32(0), ...u32(0x5F0F3CF5), ...u16(3), ...u16(UPM), ...Array(16).fill(0), ...bb.flatMap(u16), 0, 0, ...u16(8), ...u16(2), ...u16(1), 0, 0],
  hhea: [...u32(0x10000), ...u16(ASC), ...u16(DSC), 0, 0, ...u16(advMax), ...u16(bb[0]), ...u16(0), ...u16(bb[2]), ...u16(1), ...Array(14).fill(0), ...u16(N)],
  hmtx: glyphs.flatMap(g => [...u16(g.adv), ...u16(g.b ? g.b[0] : 0)]), loca: loca.flatMap(u32),
  maxp: [...u32(0x10000), ...u16(N), ...u16(maxPts), ...u16(maxC), 0, 0, 0, 0, ...u16(2), ...Array(16).fill(0)],
  name: [0, 0, ...u16(recs.length / 12), ...u16(6 + recs.length), ...recs, ...strs], post: [...u32(0x30000), ...Array(28).fill(0)]
};
const tags = Object.keys(T).sort(), nT = tags.length, es = 16 * 2 ** Math.floor(Math.log2(nT));
const out = [...u32(0x10000), ...u16(nT), ...u16(es), ...u16(Math.log2(es / 16)), ...u16(nT * 16 - es)], body = []; let off = 12 + nT * 16, headAt = 0;
const sum = a => { let s = 0; for (let i = 0; i < a.length; i += 4) s = (s + ((a[i] << 24 >>> 0) + ((a[i + 1] || 0) << 16) + ((a[i + 2] || 0) << 8) + (a[i + 3] || 0))) >>> 0; return s; };
for (const t of tags) { const d = T[t]; if (t === 'head') headAt = off; out.push(...tag(t), ...u32(sum(d)), ...u32(off), ...u32(d.length)); for (const b of d) body.push(b); while (body.length % 4) body.push(0); off = 12 + nT * 16 + body.length; }
const file = Buffer.from([...out, ...body]); file.writeUInt32BE((0xB1B0AFBA - sum([...file])) >>> 0, headAt + 8);
writeFileSync(new URL('../src/assets/collision.ttf', import.meta.url), file); console.log('collision.ttf', file.length, 'bytes', N, 'glyphs');

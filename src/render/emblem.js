// Emblems. Each is one outline in a box from -50 to 50, so the same line serves the canvas, the menus and a printed card.
import { canvas, memo } from './sprites.js';
export const SYM = {
  star: 'M0-44 9-13 41-13 15 6 25 38 0 19-25 38-15 6-41-13-9-13Z',
  eye: 'M-44 0C-22-30 22-30 44 0 22 30-22 30-44 0ZM0-15A15 15 0 1 0 0 15 15 15 0 1 0 0-15ZM0-5A5 5 0 1 1 0 5 5 5 0 1 1 0-5Z',
  flame: 'M4-46C10-22 34-12 30 14 28 34 12 44 0 44-16 44-30 32-30 12-30-2-20-10-18-24-10-18-8-10-8-4 2-14 6-28 4-46ZM2 8C-8 16-12 22-10 30-8 36 8 36 10 28 12 20 6 16 2 8Z',
  wave: 'M-46 8C-34-26 0-38 22-16 8-18 2-8 10 0 22 10 36 2 46-10 42 20 20 34-2 28-20 24-32 14-46 8ZM-40 26C-20 38 20 46 40 26 24 50-26 48-40 26Z',
  moon: 'M12-44A45 45 0 1 0 40 22 36 36 0 1 1 12-44ZM22-14 26-4 36 0 26 4 22 14 18 4 8 0 18-4Z',
  peak: 'M-46 34-14-28 2 0 12-14 46 34ZM-14-28-24-8-14-14-6-6Z',
  leaf: 'M-36 40C-46-10-6-44 40-42 44 8 8 44-24 30L10-8-30 34Z',
  bolt: 'M12-46-28 8-4 8-14 46 28-12 4-12Z',
  key: 'M0-46A19 19 0 0 0-6-9L-6 44 6 44 6 36 20 36 20 25 6 25 6 17 16 17 16 7 6 7 6-9A19 19 0 0 0 0-46ZM0-36A9 9 0 1 1 0-18 9 9 0 1 1 0-36Z',
  spiral: 'M2-2C-8-6-14 8-2 14 16 20 28-2 16-18-2-40-40-24-40 6-40 40 8 54 36 28L44 38C10 68-54 48-52 4-50-42 6-54 28-24 46 4 18 38-10 26-34 14-22-20 4-14Z',
  crown: 'M-42 30-46-22-20 0 0-38 20 0 46-22 42 30ZM-42 38 42 38 42 46-42 46Z',
  blade: 'M0-48 12-26 7 20 22 20 22 28 6 28 6 46-6 46-6 28-22 28-22 20-7 20-12-26Z',
  hand: 'M-28 6-34-20-26-22-18-4-20-38-11-39-6-8-2-44 7-43 7-8 15-36 23-34 19 2 32-10 38-4 20 30 14 46-16 46-24 28Z',
  gate: 'M-42 44-42-8C-42-56 42-56 42-8L42 44 26 44 26-6C26-34-26-34-26-6L-26 44ZM-8 44-8 6C-8-6 8-6 8 6L8 44Z',
  knot: 'M-14-44 14-44 14-14 44-14 44 14 14 14 14 44-14 44-14 14-44 14-44-14-14-14ZM0-24-24 0 0 24 24 0ZM0-10 10 0 0 10-10 0Z',
  seed: 'M0-46C30-22 34 18 0 46-34 18-30-22 0-46ZM0-26C-16-6-16 12 0 28 16 12 16-6 0-26ZM0-10C6 0 6 8 0 16-6 8-6 0 0-10Z'
};
const ring6 = r => Array.from({ length: 6 }, (_, i) => `${i ? '' : 'M'}${(Math.cos(i * Math.PI / 3 - Math.PI / 2) * r).toFixed(1)} ${(Math.sin(i * Math.PI / 3 - Math.PI / 2) * r).toFixed(1)}`).join(' ') + 'Z', disc = r => `M0-${r}A${r} ${r} 0 1 1 0 ${r} ${r} ${r} 0 1 1 0-${r}Z`;
export const FRAME = { none: '', ring: disc(70), diamond: 'M0-86 86 0 0 86-86 0Z', shield: 'M-66-66 0-82 66-66 66 14C64 54 28 76 0 88-28 76-64 54-66 14Z', hexagon: ring6(80), double: disc(66) + disc(78), sun: disc(64) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, p = (r, o) => `${(Math.cos(a + o) * r).toFixed(1)} ${(Math.sin(a + o) * r).toFixed(1)}`; return `M${p(72, -.09)} ${p(88, 0)} ${p(72, .09)}Z`; }).join('') };
// The Seventh Signature: six arcs that never quite close, and the line that goes through the gap.
SYM.seventh = 'M0-48 7-10 0-2-7-10ZM0 48-7 10 0 2 7 10ZM-11-38C-32-32-42-14-40 6L-30 4C-30-10-24-22-9-27ZM-38 18C-30 34-18 42-6 44L-9 33C-18 30-24 24-28 14ZM11 38C32 32 42 14 40-6L30-4C30 10 24 22 9 27ZM38-18C30-34 18-42 6-44L9-33C18-30 24-24 28-14Z';
const P = new Map(), path = d => { let p = P.get(d); if (!p) P.set(d, p = new Path2D(d)); return p; };
/** Draw an emblem with radius r. */
export function sigil(g, e, x, y, r, c, l, solid = 0) { g.save(); g.translate(x, y); const k = r / (e.frame && e.frame !== 'none' ? 88 : 50); g.scale(k, k); g.lineJoin = 'round'; if (FRAME[e.frame]) { const F = path(FRAME[e.frame]); if (solid) { g.fillStyle = '#07070f'; g.globalAlpha *= .85; g.fill(F); g.globalAlpha /= .85; } g.strokeStyle = c; g.lineWidth = Math.max(5, 1.4 / k); g.stroke(F); } g.fillStyle = l; g.fill(path(SYM[e.sym] || SYM.star), 'evenodd'); g.restore(); }
/** The same thing as markup, for the menus. Both arguments come from closed lists or validated colours. */
export const emblemSvg = (e, c, l) => `<svg class="emb" viewBox="-94 -94 188 188" aria-hidden="true">${FRAME[e.frame] ? `<path d="${FRAME[e.frame]}" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>` : ''}<path d="${SYM[e.sym] || SYM.star}" fill="${l}" fill-rule="evenodd"${FRAME[e.frame] ? '' : ' transform="scale(1.6)"'}/></svg>`;
export const sigilSprite = (e, c, l) => memo('sg' + e.sym + e.frame + c + l, () => { const q = canvas(256, 256); sigil(q.getContext('2d'), e, 128, 128, 122, c, l); return q; });

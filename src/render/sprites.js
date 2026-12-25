// Small images baked once and reused, which is far cheaper than live gradients or blur.
import { rgba } from '../game/characters.js';
let offline = 0;
/** Inside paint() a canvas lives in ordinary memory and the processor draws on it. */
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); if (offline) c.getContext('2d', { willReadFrequently: true }); return c; };
/** Pictures that are painted once and then only copied are painted by the processor. The graphics driver compiles a
 *  program for every new kind of brush, which made the first launch wait seconds for paint used a single time. */
export const paint = fn => { offline++; try { return fn(); } finally { offline--; } };
/** Hand a finished picture to the graphics card. */
export const print = p => { const was = offline; offline = 0; const c = canvas(p.width, p.height); offline = was; c.getContext('2d').drawImage(p, 0, 0); if (p.w) { c.w = p.w; c.h = p.h; } return c; };
const cache = new Map();
export const memo = (k, fn) => { let v = cache.get(k); if (!v) { const p = paint(fn); cache.set(k, v = { p, c: p instanceof HTMLCanvasElement ? print(p) : p }); } return offline ? v.p : v.c; };
/** The Workshop tries out colours by the dozen. Let go of what piled up; whatever is still in use is painted again on demand. */
export function tidy(all) { const big = [...cache.keys()].filter(k => k.startsWith('wh') || k.startsWith('wp')); if (big.length > (all ? 0 : 2)) big.forEach(k => cache.delete(k)); if (cache.size > (all ? 240 : 420)) cache.clear(); }
export const glow = col => memo('g' + col, () => { const c = canvas(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgba(col, .95)); r.addColorStop(.18, rgba(col, .55)); r.addColorStop(.5, rgba(col, .16)); r.addColorStop(1, rgba(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; });
export const smoke = col => memo('s' + col, () => { const c = canvas(128, 128), g = c.getContext('2d'); for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 6 + i * 2, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 34 - i * .6, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(col, .2)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return c; });
export const ring = col => memo('r' + col, () => { const c = canvas(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 100, 128, 128, 127); r.addColorStop(0, rgba(col, 0)); r.addColorStop(.5, rgba(col, .25)); r.addColorStop(.72, rgba(col, 1)); r.addColorStop(.86, rgba(col, 1)); r.addColorStop(1, rgba(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return c; });
export const petal = col => memo('p' + col, () => { const c = canvas(32, 32), g = c.getContext('2d'); g.fillStyle = col; g.beginPath(); g.ellipse(16, 16, 15, 10, 0, 0, 7); g.fill(); return c; });
/** Seamless 512 px tile of falling rain. */
export const rain = () => memo('rain', () => { const c = canvas(512, 512), g = c.getContext('2d'); g.strokeStyle = 'rgba(175,208,255,.42)'; g.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const x = (i * 197.3) % 512, y = (i * 331.7) % 512, l = .6 + (i % 7) * .1; for (const dy of [0, -512, 512]) for (const dx of [0, -512]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + 6 * l, y + dy - 34 * l); g.stroke(); } } return c; });
export const shell = (a, b) => memo('n' + a + b, () => { const c = canvas(512, 512), g = c.getContext('2d'), r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, rgba(b, .85)); r.addColorStop(.3, rgba(b, .4)); r.addColorStop(.62, rgba(a, .34)); r.addColorStop(.88, rgba(a, .9)); r.addColorStop(.94, rgba(b, .95)); r.addColorStop(1, rgba(a, 0)); g.fillStyle = r; g.fillRect(0, 0, 512, 512); return c; });
export const star = (col, light) => memo('x' + col, () => {
  const c = canvas(320, 320), g = c.getContext('2d'); g.translate(160, 160); g.globalCompositeOperation = 'lighter'; g.drawImage(glow(col), -150, -150, 300, 300);
  const burst = (n, r0, r1, fill, off) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = off + i * Math.PI / n, r = i % 2 ? r0 : r1 * (.55 + .45 * Math.abs(Math.sin(i * 7.3))); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
  burst(11, 20, 154, rgba(col, .75), .2); burst(9, 17, 112, rgba(light, .9), .5); burst(7, 15, 70, '#ffffff', .1); g.drawImage(glow('#ffffff'), -46, -46, 92, 92); return c;
});

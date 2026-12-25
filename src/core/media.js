// Sound packs. Browsers refuse to fetch() neighbours of a page opened by double click but will still run a script
// from beside it, so every pack is a small script that hands over base64 text. Works from file://, a server and offline.
import { MEDIA } from './manifest.js';
const packs = new Map(), waiting = new Map();
if (typeof window !== 'undefined') window.__stick = (name, data) => waiting.get(name)?.(data);
export const has = name => !!MEDIA[name];
export const url = name => `./media/${name}.js?v=${MEDIA[name].v}`;
/** Load a pack once. Resolves to its files by name, or to null when it is missing: never throws. */
export function pack(name) {
  if (!MEDIA[name]) return Promise.resolve(null); if (packs.has(name)) return packs.get(name);
  const p = new Promise(ok => { const s = document.createElement('script'), end = d => { waiting.delete(name); s.remove(); if (!d) packs.delete(name); ok(d || null); }; waiting.set(name, end); s.src = url(name); s.onerror = () => end(null); s.onload = () => { if (waiting.has(name)) end(null); }; document.head.append(s); });
  packs.set(name, p); return p;
}
export const drop = name => packs.delete(name);
export function bytes(b64) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
export const packList = () => Object.keys(MEDIA);
export const totalMB = () => Object.values(MEDIA).reduce((a, m) => a + m.kb, 0) / 1024;
/** Fetch every pack into the browser's cache so the whole story works with no connection. Only useful on a website. */
export async function keepAll(progress) {
  const L = packList(); let n = 0, bad = 0; for (const name of L) { try { const r = await fetch(url(name)); if (!r.ok) throw 0; await r.arrayBuffer(); } catch { bad++; } progress?.(++n / L.length, bad); } return !bad;
}

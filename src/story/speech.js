// Dialogue playback: finds the recording for a line, shows its subtitle, and knows when it is over. With no
// recording, no sound permission or the volume at zero, the subtitle simply stays up long enough to be read.
import { pack, drop, bytes, has } from '../core/media.js';
import { context, voice, quiet } from '../core/audio.js';
import { save } from '../core/save.js';
import { line } from './script.js';
export const SPEAKER = {
  nar: ['Narrator', '#ffe2a8'], phantom: ['Phantom', '#5cb4ff'], titan: ['Titan', '#ff9a4a'], shadow: ['Shadow', '#bd84ff'], voltage: ['Voltage', '#ffe04a'], frost: ['Frost', '#8fe9ff'], inferno: ['Inferno', '#ff6a58'],
  marrow: ['Marrow', '#e6c988'], pell: ['Pell', '#5fe6c8'], tam: ['Tam', '#ffb27c'], aren: ['Aren', '#ffeac2'], cantor: ['The Cantor', '#ffcf7a'], echo: ['Echo', '#f2d59a'], wren: ['Wren', '#bfe8ff'], target: ['Target', '#f1c56a']
};
export const talk = { now: null, log: [], who: null };
const STAY = new Set(['core', 'workshop', 'target']), ready = new Map(), box = () => document.getElementById('subs');
/** Bring one chapter's recordings in, and let go of the others. */
export async function openPack(name) { for (const k of [...ready.keys()]) if (k !== name && !STAY.has(k)) { ready.delete(k); drop('voice-' + k); } if (ready.has(name)) return true; const d = await pack('voice-' + name); if (d) ready.set(name, { raw: d, buf: new Map() }); return !!d; }
export const voiced = name => has('voice-' + name);
async function decode(l) { const p = ready.get(l.pack), ac = context(); if (!p || !ac || !p.raw[l.id]) return null; if (p.buf.has(l.id)) return p.buf.get(l.id); try { const b = await ac.decodeAudioData(bytes(p.raw[l.id])); p.buf.set(l.id, b); if (p.buf.size > 10) p.buf.delete(p.buf.keys().next().value); return b; } catch { return null; } }
export const prime = key => { const l = line(key); if (l) decode(l); };
export const readTime = text => 1.1 + text.split(/\s+/).length * .34;
/** Words written by players are shown exactly as written, whatever they contain. */
export const plain = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function subtitle(l, small) {
  const b = box(); if (!b) return; if (!l || !save.settings.subs) { b.className = ''; return; } const [n, c] = (l.as || SPEAKER[l.who] || [l.who, '#fff']).map(plain);
  b.innerHTML = `<b class="d" style="color:${c}">${n}</b><p>${l.plain ? plain(l.text) : l.text}</p>`; b.style.setProperty('--ss', [.86, 1, 1.24][save.settings.subSize] || 1); b.className = 'on' + (small ? ' small' : '') + (small === 'menu' ? ' menu' : '') + (l.who === 'nar' ? ' nar' : '');
}
/** Say a line. Returns a handle whose `over` turns true when it has finished. small: a remark in the middle of a fight. */
export function say(key, { small, end, line: given } = {}) {
  hushNow(); const l = given || line(key); if (!l) return { over: true, stop() {} }; const h = talk.now = { l, over: false, t0: performance.now(), secs: readTime(l.text), live: false, stop() { if (h.over) return; h.over = true; mute(l); clearTimeout(h.timer); if (talk.now === h) { talk.now = null; quiet(); subtitle(null); } } };
  const done = () => { if (h.over) return; h.over = true; clearTimeout(h.timer); if (talk.now === h) talk.now = null; if (small) setTimeout(() => { if (!talk.now) subtitle(null); }, 500); end?.(); };
  talk.log.push(l); if (talk.log.length > 160) talk.log.shift(); h.done = done; h.small = small; begin(h); return h;
}
function begin(h) {
  subtitle(h.l, h.small); h.secs = readTime(h.l.text); h.timer = setTimeout(h.done, h.secs * 1000); if (h.l.device && save.settings.voice > 0 && context()) try { const u = new SpeechSynthesisUtterance(h.l.text); u.voice = h.l.device; u.volume = Math.min(1, save.settings.voice * save.settings.master); u.onend = () => h.done(); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* the subtitle is enough */ }
  decode(h.l).then(b => { if (h.over || !b || talk.now !== h || h.frozen) return; clearTimeout(h.timer); h.live = true; h.secs = voice(b, h.done); h.timer = setTimeout(h.done, h.secs * 1000 + 700); });
}
/** Pausing in the middle of a line: stop now, and say the whole line again on the way back, so nothing is missed. */
const mute = l => { if (l.device) try { speechSynthesis.cancel(); } catch { /* nothing was speaking */ } };
export function freeze() { const h = talk.now; if (!h || h.frozen) return; h.frozen = true; mute(h.l); clearTimeout(h.timer); quiet(); subtitle(null); }
export function thaw() { const h = talk.now; if (h?.frozen) { h.frozen = false; begin(h); } }
export function hushNow() { talk.now?.stop(); quiet(); }
/** Remarks outside the story, such as picking a fighter. Never interrupts the story itself. */
export function remark(key, small = true) { const p = /^target[.+]/.test(key) ? 'target/' : 'core/'; if (!save.settings.barks || !ready.has(p.slice(0, -1)) || !line(p + key)) return null; return say(p + key, { small }); }

// Keyboard, gamepad and touch, all reduced to the same per-step button intents.
import { save } from './save.js';
export const ACTIONS = ['left', 'right', 'up', 'down', 'light', 'heavy', 'special', 'ult', 'dash'];
const down = new Set(), edge = [{}, {}], pads = [{}, {}], touch = { held: {}, btn: {}, dir: {} };
const join = () => { touch.held = { ...touch.btn, ...touch.dir }; }, buzz = n => { if (save.settings.buzz !== false) try { navigator.vibrate?.(n); } catch { /* not on this device */ } };
let last = [{ k: '', t: 0 }, { k: '', t: 0 }];
export const input = { solo: true, capture: null, onNav: null, onAny: null, playing: false };
const sidesFor = (code) => { const out = []; save.settings.keys.forEach((m, i) => { for (const a of ACTIONS) if (m[a].includes(code)) out.push([input.solo ? 0 : i, a]); }); return out; };
function press(i, a) { edge[i][a] = true; if (a === 'left' || a === 'right') { const n = performance.now(), l = last[i]; if (l.k === a && n - l.t < 230) { edge[i].dash = true; l.k = ''; } else { l.k = a; l.t = n; } } }
const NAV = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', Escape: 'back', Backspace: 'back' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const T = e.target; if (T?.matches?.('input, textarea') && !input.playing) { const line = T.matches('input'); if (e.code === 'Escape' || line && e.code === 'Enter') { e.preventDefault(); T.blur(); } else if (line && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) { e.preventDefault(); input.onNav?.(NAV[e.code]); } return; }
  if (input.capture) { e.preventDefault(); const f = input.capture; input.capture = null; f(e.code); return; }
  if (NAV[e.code] || sidesFor(e.code).length) e.preventDefault(); input.onAny?.(e.code); if (input.playing && e.code !== 'Escape' && e.code !== 'KeyP') { if (!e.repeat) { down.add(e.code); for (const [i, a] of sidesFor(e.code)) press(i, a); } return; }
  if (e.code === 'KeyP' && input.playing) input.onNav?.('back'); else if (NAV[e.code] && !(e.repeat && ['ok', 'back'].includes(NAV[e.code]))) input.onNav?.(NAV[e.code]);
});
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); touch.btn = {}; touch.dir = {}; join(); });
const PB = { 0: 'light', 2: 'light', 1: 'heavy', 3: 'heavy', 5: 'special', 7: 'ult', 4: 'dash', 6: 'down', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }, PN = { 0: 'ok', 1: 'back', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 9: 'back' };
let navPrev = {}, navT = 0;
/** Poll pads once per rendered frame. Pad layout: A/X light, B/Y heavy, RB special, RT ultimate, LB dash, LT guard. */
export function poll() {
  const list = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; if (!list.length) { if (input.pads) { pads[0] = {}; pads[1] = {}; input.pads = 0; } return; } input.pads = list.length; const nav = {};
  list.slice(0, 2).forEach((g, n) => {
    const i = input.solo ? 0 : list.length === 1 ? 1 : n, h = {}, x = g.axes[0] || 0, y = g.axes[1] || 0; for (const b in PB) if (g.buttons[b]?.pressed) h[PB[b]] = true; if (x < -.45) h.left = true; if (x > .45) h.right = true; if (y < -.6) h.up = true; if (y > .6) h.down = true;
    for (const a in h) if (!pads[i][a] && input.playing) press(i, a); pads[i] = h; for (const b in PN) if (g.buttons[b]?.pressed) nav[PN[b]] = true; for (const a of ['left', 'right', 'up', 'down']) if (h[a]) nav[a] = true; if (input.playing) nav.start = g.buttons[9]?.pressed;
  });
  const t = performance.now(); if (input.playing) { if (nav.start && !navPrev.start) input.onNav?.('back'); } else for (const k in nav) if (nav[k] && (!navPrev[k] || (!['ok', 'back'].includes(k) && t - navT > 230))) { navT = t; input.onAny?.('Pad'); input.onNav?.(k); } navPrev = nav;
}
export function intent(i) { const o = edge[i]; edge[i] = {}; const m = save.settings.keys, sets = input.solo ? m : [m[i]]; for (const a of ['left', 'right', 'down']) { o[a] = a === 'down' && o.down || pads[i][a] || (i === 0 && touch.held[a]) || sets.some(k => k[a].some(c => down.has(c))) || false; } return o; }
export function clearInput() { down.clear(); edge[0] = {}; edge[1] = {}; touch.btn = {}; touch.dir = {}; join(); }
/** Touch pads: fingers can slide between buttons, and every button takes its own finger. */
export function bindTouch(root) {
  const map = new Map(), at = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-t]');
  const sync = () => { const h = {}; root.querySelectorAll('[data-t]').forEach(b => b.classList.remove('on')); for (const b of map.values()) if (b) { b.classList.add('on'); for (const a of b.dataset.t.split(' ')) h[a] = true; } touch.btn = h; join(); };
  const set = (e, b) => { if (map.get(e.pointerId) !== b) { map.set(e.pointerId, b); if (b) { for (const a of b.dataset.t.split(' ')) press(0, a); buzz(9); } sync(); } };
  root.addEventListener('pointerdown', e => { if (!at(e)) return; e.preventDefault(); set(e, at(e)); }); root.addEventListener('pointermove', e => { if (map.has(e.pointerId)) set(e, at(e)); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (map.delete(e.pointerId)) sync(); }); root.addEventListener('contextmenu', e => e.preventDefault());
}
/** The thumbstick. It starts where the thumb lands and follows if the thumb wanders off. Two quick flicks dash, like two quick taps of a key. */
export function bindStick(zone) {
  let id = null, ox = 0, oy = 0, R = 1; const base = zone.querySelector('.base'), knob = zone.querySelector('.knob');
  const put = (e, x, y) => { const z = zone.getBoundingClientRect(); e.style.left = x - z.left + 'px'; e.style.top = y - z.top + 'px'; };
  const move = (x, y) => {
    let dx = x - ox, dy = y - oy; const n = Math.hypot(dx, dy); if (n > R * 1.5) { const k = 1 - R * 1.5 / n; ox += dx * k; oy += dy * k; dx = x - ox; dy = y - oy; put(base, ox, oy); } const c = Math.min(1, R / (n || 1)); put(knob, ox + dx * c, oy + dy * c);
    const was = touch.dir, X = dx / R, Y = dy / R, d = {}, side = was.left || was.right ? .22 : .32; if (X < -side) d.left = true; if (X > side) d.right = true; if (Y < (was.up ? -.42 : -.6) && -Y > Math.abs(X) * .6) d.up = true; if (Y > (was.down ? .38 : .52) && Y > Math.abs(X) * .8) { d.down = true; delete d.left; delete d.right; }
    for (const a in d) if (!was[a]) press(0, a); if (d.up && !was.up) buzz(9); touch.dir = d; join();
  };
  const end = e => { if (e.pointerId !== id) return; id = null; touch.dir = {}; join(); zone.classList.remove('on'); for (const q of [base, knob]) q.style.left = q.style.top = ''; };
  zone.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { zone.setPointerCapture(id); } catch { /* the finger has already left */ } R = base.offsetWidth / 2; ox = e.clientX; oy = e.clientY; zone.classList.add('on', 'used'); put(base, ox, oy); move(ox, oy); });
  zone.addEventListener('pointermove', e => { if (e.pointerId === id) move(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, end); addEventListener('blur', () => { if (id !== null) end({ pointerId: id }); });
}
export const keyName = c => (c || '-').replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Numpad', 'Num ').replace('Semicolon', ';').replace('Slash', '/').replace('Period', '.').replace('Comma', ',').replace(/(Left|Right)$/, (m, a, o) => o ? ' ' + m : m);
/** Is any button at all being held, on any device? Rhythm passages use this for long notes. */
export const holding = () => down.size > 0 || pads.some(p => Object.values(p).some(Boolean)) || Object.values(touch.held).some(Boolean) || !!input.tapped;

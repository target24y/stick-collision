// Going back, the way a phone does it: the back gesture or button of the device, a swipe in from the left edge, and the
// browser's own back button all do what Esc does. A game is one page, so without this the first swipe would leave it.
// Browsers only count history that was made while somebody was touching the page, so a few steps are laid down at every
// tap, and each step back uses one up.
import { ui } from './ui.js';
import { input } from '../core/input.js';
const DEPTH = 6, EDGE = .1, android = /Android/i.test(navigator.userAgent);
let at = 0, going = false, last = 0;
const lay = () => { try { while (at < DEPTH) history.pushState({ step: at + 1 }, ''), at++; } catch { /* no history here: the button and the swipe still work */ } };
/** One step back. Two signals for the same gesture count once. */
const step = () => { const t = performance.now(); if (t - last < 350) return; last = t; input.onNav?.('back'); };
const home = () => !!ui.cur?.any;
export function bindBack(stage, again) {
  at = history.state?.step || 0; for (const e of ['pointerup', 'keydown']) addEventListener(e, lay, true);
  addEventListener('popstate', e => {
    const to = e.state?.step || 0, was = at; at = to; if (going) { going = false; history.back(); return; } if (to >= was) return;
    if (home()) { if (to) { going = true; history.go(-to); } else history.back(); return; } // on the title there is nothing to go back to: let them leave
    step();
  });
  // on Android the first back gesture only ends the full screen. It was meant for the game, and the next tap fills the screen again
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement || !android || document.hidden || ui.app.windowed) { ui.app.windowed = false; return; } if (home()) return; step(); again(); });
  const hint = document.createElement('div'); hint.id = 'swipe'; hint.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>'; stage.append(hint);
  let id = null, x = 0, y = 0, far = 0; const end = () => { id = null; hint.className = ''; hint.style.transform = ''; };
  addEventListener('pointerdown', e => { if (id !== null) { end(); return; } if (e.pointerType !== 'touch' || input.playing || home() || !ui.cur?.back || ui.app.busy || e.clientX > innerWidth * EDGE || e.target.closest?.('input, textarea, .sl, .line')) return; id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; }, true);
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = Math.abs(e.clientY - y); if (dy > 24 && dy > dx * .8) { end(); return; } far = dx; hint.className = dx > 64 ? 'on full' : dx > 12 ? 'on' : ''; hint.style.transform = `translate(${Math.min(dx, 90) * .6}px, ${y - stage.getBoundingClientRect().y}px)`; }, true);
  addEventListener('pointerup', e => { if (e.pointerId !== id) return; const yes = far > 64; end(); if (yes) step(); }, true); addEventListener('pointercancel', e => { if (e.pointerId === id) end(); }, true);
}

// The controls phones and tablets get in a fight. The left half of the screen is a thumbstick that appears wherever the
// thumb lands; the right thumb gets round buttons, sized by how often they are needed. The parts of the story that need
// fewer buttons keep the plain ones. Positions are [name, label, distance from the right, from the bottom, diameter] in rem.
import { save } from '../core/save.js';
import { input, bindTouch, bindStick } from '../core/input.js';
const S = save.settings, RIGHT = [['light', 'Light', 22.5, 17.5, 15.5], ['heavy', 'Heavy', 8.4, 19.6, 13], ['special', 'Special', 25, 33.4, 11.8], ['down special', 'Power', 11.6, 34, 11.8], ['ult', 'Ult', 38.4, 27.6, 11.8], ['dash', 'Dash', 37.6, 13.8, 11.4], ['up', 'Jump', 7.8, 47.4, 10.6]];
const PLAIN = [['left', '<', 2, 8.4], ['right', '>', 14.4, 8.4], ['down', 'Guard', 26.8, 8.4]];
let root, el = {}, was = '';
export function build(node) {
  root = node; root.innerHTML = `<div id="stick"><i class="base"></i><i class="knob"></i><small>Move<br>Up: jump. Down: guard</small></div>` + PLAIN.map(([a, l, x, y]) => `<b class="ar" data-t="${a}" style="left:${x}rem;bottom:${y}rem">${l}</b>`).join('') + RIGHT.map(([a, l, x, y, d]) => `<b class="rd k-${a.split(' ').at(-1)}${a.includes(' ') ? '2' : ''}" data-t="${a}" style="--x:${x};--y:${y};--d:${d}"><s></s><span>${l}</span></b>`).join('');
  bindTouch(root); bindStick(root.querySelector('#stick')); for (const k of ['special', 'special2', 'ult', 'dash']) el[k] = root.querySelector('.k-' + k);
  // two quick taps or a pinch must never zoom the page in the middle of a fight
  for (const e of ['gesturestart', 'dblclick']) document.addEventListener(e, v => v.preventDefault(), { passive: false });
}
export function apply() { const B = document.body.classList; B.toggle('sticky', S.stick !== false); root.style.setProperty('--k', [.88, 1, 1.14][S.padSize ?? 1]); root.style.setProperty('--op', [.35, .6, .85][S.padSee ?? 1]); }
/** Show what is ready: a special that is recharging drains, power and ultimate light up when there is energy for them. */
export function show(m) {
  if (!m || !input.playing) return; const f = m.f[0], cd = f.c.moves.s1.cd || 1, fin = f.combo >= 3 && f.energy >= 100, u = f.energy >= 300 || fin, q = [Math.ceil(20 * f.cd / cd), f.energy >= (f.c.moves.s2.cost ?? 100), u, fin, f.stamina >= 20].join(); if (q === was) return; was = q;
  el.special.style.setProperty('--cd', Math.min(1, f.cd / cd)); el.special.classList.toggle('dim', f.cd > 0); el.special2.classList.toggle('dim', f.energy < (f.c.moves.s2.cost ?? 100)); el.ult.classList.toggle('dim', !u); el.ult.classList.toggle('hot', u); el.ult.lastChild.textContent = fin ? 'Finish' : 'Ult'; el.dash.classList.toggle('dim', f.stamina < 20);
}

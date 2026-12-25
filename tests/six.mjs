// The six original fighters must fight exactly as they did in V4. Every pairing plays a seeded match with seeded
// button presses and the whole journey is boiled down to one number, compared with numbers taken from V4 itself.
// node tests/six.mjs          check      node tests/six.mjs --write   record (only ever done on the V4 checkpoint)
import { readFileSync, writeFileSync } from 'node:fs';
import { Match } from '../src/game/match.js';
import { rng } from '../src/game/rng.js';
const SIX = ['phantom', 'titan', 'shadow', 'voltage', 'frost', 'inferno'], file = new URL('./six-v4.json', import.meta.url), B = ['light', 'light', 'light', 'heavy', 'heavy', 'special', 'ult', 'dash', 'up'];
export function trace(a, b, seed) {
  const m = new Match({ p1: { id: a, skin: 0 }, p2: { id: b, skin: 1 }, seed, intro: 'short', rounds: 2, time: 60 }), r = rng(seed + 9), hold = [{}, {}]; let h = 2166136261; const mixin = v => { h = Math.imul(h ^ (Math.round(v * 64) | 0), 16777619) >>> 0; };
  for (let n = 0; n < 9000 && m.phase !== 'done'; n++) {
    const inp = [0, 1].map(i => { const f = m.f[i], e = m.f[1 - i], to = e.x > f.x ? 'right' : 'left', far = Math.abs(e.x - f.x) > 190; if (n % 9 === i * 4) hold[i] = { [r() < (far ? .85 : .45) ? to : to === 'left' ? 'right' : 'left']: r() < .8, down: r() < .16 }; const o = { ...hold[i] }; if (r() < .16) o[B[r() * B.length | 0]] = true; return o; });
    m.step(inp[0], inp[1]); if (m.events.length) { mixin(m.events.length); m.events.length = 0; } if (n % 5 === 0) for (const f of m.f) { mixin(f.x); mixin(f.y); mixin(f.hp); mixin(f.energy); mixin(f.stamina); mixin(f.pose[0]); mixin(f.pose[5]); }
  } return h;
}
const out = {}; for (const a of SIX) for (const b of SIX) out[a + '-' + b] = [1, 2].map(s => trace(a, b, s * 7717));
if (process.argv.includes('--write')) { writeFileSync(file, JSON.stringify(out, null, 1)); console.log('recorded'); }
else { const was = JSON.parse(readFileSync(file, 'utf8')), bad = Object.keys(was).filter(k => String(was[k]) !== String(out[k])); if (bad.length) { console.error('the six have changed: ' + bad.join(', ')); process.exit(1); } console.log(`  ok  all ${Object.keys(was).length * 2} seeded matches between the six are step for step what they were in V4`); }

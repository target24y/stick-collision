// A measuring bench, not a test: plays made fighters against the six and prints who wins with what. node tests/lab.mjs [matches] [seed]
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
const [n = 1400, seed0 = 1, child] = process.argv.slice(2);
if (!child) {
  const k = Math.max(1, availableParallelism() - 1), all = []; let left = k; for (let i = 0; i < k; i++) fork(fileURLToPath(import.meta.url), [Math.ceil(n / k), +seed0 + i * 1000, 1]).on('message', m => { all.push(...m); if (!--left) report(all); });
  const report = R => { const T = {}; for (const r of R) for (const [k, v] of Object.entries(r.tag)) { const q = ((T[k] ||= {})[v] ||= [0, 0, 0]); q[0]++; q[1] += r.win; q[2] += r.secs; } console.log(`${R.length} matches, made fighters win ${(R.reduce((a, r) => a + r.win, 0) / R.length * 100).toFixed(1)}%`); for (const k in T) console.log(k.padEnd(8), Object.entries(T[k]).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(([v, q]) => `${v} ${(q[1] / q[0] * 100).toFixed(0)}%(${q[0]})`).join('  ')); };
} else {
  let s = +seed0; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const { Match } = await import('../src/game/match.js'), { Brain } = await import('../src/game/ai.js'), { ROSTER } = await import('../src/game/characters.js'), { chance } = await import('../src/game/format.js'), out = [];
  for (let i = 0; i < +n; i++) { const d = chance(), foe = ROSTER[i % 6], m = new Match({ p1: { spec: d }, p2: { id: foe }, rounds: 1, seed: i + +seed0 * 77 }), A = new Brain(2), B = new Brain(2); let k = 0; while (m.phase !== 'done' && k++ < 9000) { m.step(A.think(m.f[0], m), B.think(m.f[1], m)); m.events.length = 0; } const top = Object.entries(d.stats).sort((a, b) => b[1] - a[1])[0][0]; out.push({ win: m.winner === m.f[0] ? 1 : 0, secs: k / 60, tag: { gait: d.style.gait, energy: d.power.energy, s1: d.power.s1, s2: d.power.s2, ult: d.power.ult, top, temper: d.style.temper, foe } }); }
  process.send(out); process.exit(0);
}

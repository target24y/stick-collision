// Fight-quality metrics from CPU v CPU matches, using the same skeleton the renderer draws.
// node tools/measure.mjs [path to a src folder] [matches per pairing] [CPU level]
import { fork } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const [dir = resolve(import.meta.dirname, '../src'), N = 4, LV = 2, PART] = process.argv.slice(2), at = p => import(pathToFileURL(resolve(dir, p)).href);
const KEYS = ['frames', 'overlap', 'deep', 'close', 'comboFrames', 'hits', 'combos', 'multi', 'c4', 'moves', 'same', 'matches', 'secs', 'rounds', 'crowd'];
if (PART === undefined) {
  const got = []; await Promise.all([0, 1, 2, 3, 4, 5].map(p => new Promise(r => fork(fileURLToPath(import.meta.url), [dir, N, LV, p].map(String)).on('message', m => got.push(m)).on('exit', r))));
  const S = Object.fromEntries(KEYS.map(k => [k, got.reduce((a, g) => a + g[k], 0)])), use = {}; got.forEach(g => { for (const k in g.use) use[k] = (use[k] || 0) + g.use[k]; });
  const p = (a, b) => (100 * a / b).toFixed(1) + '%', d = got.flatMap(g => g.dist).sort((a, b) => a - b), q = v => Math.round(d[Math.floor(d.length * v)]), t = got.flatMap(g => g.travel), H = Object.values(use), tot = H.reduce((a, b) => a + b, 0), ids = new Set(Object.keys(use).map(k => k.split(':')[0]));
  const ent = [...ids].map(id => { const v = Object.entries(use).filter(([k]) => k.startsWith(id + ':')).map(e => e[1]), s = v.reduce((a, b) => a + b, 0); return 2 ** v.reduce((a, x) => a - x / s * Math.log2(x / s), 0); });
  console.log(JSON.stringify({ matches: S.matches, 'body overlap (share of frames)': p(S.overlap, S.frames), 'deep overlap': p(S.deep, S.frames), 'overlap during combos': p(S.crowd, S.comboFrames), 'within 100px on the ground': p(S.close, S.frames), 'distance p10/p50/p90': [q(.1), q(.5), q(.9)].join(' / '), 'arena span covered per round (px of 1660)': Math.round(t.reduce((a, b) => a + b, 0) / t.length), 'combos of 2+ hits per round': (S.multi / S.rounds).toFixed(1), 'combos of 4+ per round': (S.c4 / S.rounds).toFixed(1), 'average hits when 2+': (S.hits / S.multi).toFixed(1), 'longest': Math.max(...got.map(g => g.long)), 'attack repeats previous attack': p(S.same, S.moves), 'effective variety (moves per fighter)': (ent.reduce((a, b) => a + b, 0) / ent.length).toFixed(1), 'round length s': (S.secs / S.rounds).toFixed(1) }, null, 1));
} else {
  let seed = 11 + PART * 7919; Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const { Match } = await at('game/match.js'), { Brain } = await at('game/ai.js'), { ROSTER } = await at('game/characters.js'), { solve, newJ } = await at('render/rig.js');
  const S = Object.fromEntries(KEYS.map(k => [k, 0])); S.dist = []; S.travel = []; S.use = {}; S.long = 0; const J = [newJ(), newJ()];
  const seg = (a, b, c, d) => { let best = 1e9; for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) { const u = i / 5, v = j / 5; best = Math.min(best, Math.hypot(a[0] + (b[0] - a[0]) * u - c[0] - (d[0] - c[0]) * v, a[1] + (b[1] - a[1]) * u - c[1] - (d[1] - c[1]) * v)); } return best; };
  const a = ROSTER[PART]; for (const b of ROSTER) for (let i = 0; i < N; i++) {
    const m = new Match({ p1: { id: a }, p2: { id: b, skin: 1 } }), B = [new Brain(+LV), new Brain(+LV)]; let n = 0, lo = 1e9, hi = -1e9, lastR = 1; const last = ['', ''], c = [0, 0];
    while (m.phase !== 'done' && n++ < 60 * 700) {
      m.step(B[0].think(m.f[0], m), B[1].think(m.f[1], m)); for (const e of m.events) if (e[0] === 'move') { const k = e[1].id + ':' + e[2]; S.use[k] = (S.use[k] || 0) + 1; S.moves++; if (last[e[1].side] === e[2]) S.same++; last[e[1].side] = e[2]; } m.events.length = 0;
      if (m.round !== lastR) { S.travel.push(hi - lo); lo = 1e9; hi = -1e9; lastR = m.round; } if (m.phase !== 'fight') continue; const [f, g] = m.f;
      f.combo > c[0] ? c[0] = f.combo : 0; g.combo > c[1] ? c[1] = g.combo : 0; m.f.forEach((q, s) => { if (!q.combo && c[s]) { if (c[s] > 1) { S.multi++; S.hits += c[s]; if (c[s] > 3) S.c4++; S.long = Math.max(S.long, c[s]); } c[s] = 0; } });
      const mid = (f.x + g.x) / 2; lo = Math.min(lo, mid - Math.abs(f.x - g.x) / 2); hi = Math.max(hi, mid + Math.abs(f.x - g.x) / 2); S.frames++; const dx = Math.abs(f.x - g.x); if (n % 5 === 0) S.dist.push(dx); if (f.y === 0 && g.y === 0 && dx < 100 && f.state !== 'down' && g.state !== 'down') S.close++;
      if (f.hidden > 0 || g.hidden > 0) continue; solve(f, 1, J[0]); solve(g, 1, J[1]); const r = q => 18 * q.c.thick * q.c.scale, [p, q] = J, need = r(f) + r(g), D = Math.min(seg(p.hip, p.chest, q.hip, q.chest), seg(p.chest, p.head, q.chest, q.head) - 4, seg(p.hip, p.chest, q.chest, q.head) - 2, seg(q.hip, q.chest, p.chest, p.head) - 2);
      const combo = f.combo > 1 || g.combo > 1; if (combo) S.comboFrames++; if (D < need) { S.overlap++; if (combo) S.crowd++; } if (D < need * .5) S.deep++;
    } S.travel.push(hi - lo); S.matches++; S.secs += n / 60; S.rounds += m.round;
  } process.send(S);
}

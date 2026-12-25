// Headless checks: rules, resource limits, AI sanity and roster balance. Run: npm test [matches per pairing]
import assert from 'node:assert/strict';
import { Match } from '../src/game/match.js';
import { Brain } from '../src/game/ai.js';
import { ROSTER, CHARS } from '../src/game/characters.js';
import { Recorder, Player, sum, best } from '../src/core/replay.js';
import { COMBOS, Runner } from '../src/game/combos.js';
import { solve, newJ } from '../src/render/rig.js';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
// The suites are independent, so with no arguments they run side by side and the results are merged here.
const [SUITE, PART = 0, N = 24] = process.argv.slice(2), none = {}, pct = v => (v * 100).toFixed(0) + '%';
// Seeded randomness: the same code always gives the same result, so a deploy never fails by bad luck.
let seed = 1 + +PART * 7919 + +(process.env.SEED || 0) * 104729;
Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
if (!SUITE) {
  // Longest first, through a queue that leaves one core free, so the total time is close to the ideal split.
  const six = [0, 1, 2, 3, 4, 5], jobs = [...six.map(p => ['balance', p]), ...six.map(p => ['levels', p]), ['combos', 0], ['v3', 0], ...[0, 1, 2].map(p => ['spacing', p]), ['rules', 0], ['story', 0]], got = [], codes = [], queue = [...jobs];
  const worker = async () => { while (queue.length) { const j = queue.shift(); codes.push(await new Promise(r => { let txt = ''; const c = fork(fileURLToPath(import.meta.url), j.map(String), { silent: true }).on('message', m => got.push(m)).on('close', x => { process.stdout.write(txt); r(x); }); c.stdout.on('data', d => txt += d); c.stderr.on('data', d => txt += d); })); } };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, worker));
  const B = got.filter(g => g.wins), sum = (k, id) => B.reduce((a, g) => a + g[k][id], 0), n = B.reduce((a, g) => a + g.cnt, 0);
  console.log(`  ${n} CPU matches, average round ${(B.reduce((a, g) => a + g.secs, 0) / n).toFixed(0)}s including intros, longest combo ${Math.max(...B.map(g => g.combo))}`);
  const rate = ROSTER.map(r => sum('wins', r) / sum('games', r)); console.log('  win rate: ' + ROSTER.map((r, i) => `${r} ${pct(rate[i])}`).join('  '));
  const even = rate.every(v => v > .35 && v < .65); if (!even) console.log('  FAIL  a fighter is outside 35-65%'); const L = got.filter(g => 'level' in g), rung = [0, 1, 2].map(i => { const q = L.filter(g => g.level === i); return q.reduce((a, g) => a + g.w, 0) / q.reduce((a, g) => a + g.g, 0); });
  console.log('  difficulty: ' + rung.map((v, i) => `level ${i + 1} beats level ${i} ${pct(v)}`).join('  ')); const steps = rung.every(v => v > .6); if (!steps) console.log('  FAIL  difficulty levels are not ordered');
  process.exit(codes.some(Boolean) || !even || !steps ? 1 : 0);
}
const make = (a, b, o = {}) => { const m = new Match({ p1: { id: a }, p2: { id: b }, ...o }); while (m.phase !== 'fight') m.step(none, none); m.events.length = 0; return m; };
const near = (m, d = 90) => { m.f[0].x = -d / 2; m.f[1].x = d / 2; };
const run = (m, n, a = none, b = none) => { for (let i = 0; i < n; i++) m.step(a, b); };
let ok = 0; const test = (name, fn, suite = 'rules') => { if (suite !== SUITE) return; fn(); ok++; console.log('  ok  ' + name); };

test('every fighter: three-hit chain connects and combos', () => { for (const id of ROSTER) { const m = make(id, 'titan'); near(m); let best = 0; for (let i = 0; i < 160; i++) { m.step({ light: i % 5 === 0 && i < 110 }, none); best = Math.max(best, m.f[0].combo); } assert(best >= 3, id + ' ' + best); } });
test('guard stops damage, drains stamina, and eventually breaks', () => { const m = make('titan', 'frost'); near(m); let broke = false; for (let i = 0; i < 900 && !broke; i++) { if (i % 60 === 0) near(m); m.step({ heavy: i % 30 === 0 }, { down: true }); broke = m.events.some(e => e[0] === 'break'); } assert(broke); assert(m.f[1].hp > 75); });
test('guard only works facing the attacker', () => { const m = make('phantom', 'frost'); near(m, 90); m.f[1].dir = 1; m.f[1].guarding = true; assert.equal(m.strike(m.f[0], m.f[1], CHARS.phantom.moves.h), 'hit'); });
test('specials respect cooldown and energy', () => { const m = make('phantom', 'titan'); near(m, 700); m.step({ special: true, down: true }, none); assert.equal(m.f[0].mv, null); m.step({ special: true }, none); assert.equal(m.f[0].mvKey, 's1'); run(m, 70); m.step({ special: true }, none); assert.equal(m.f[0].mv, null); });
test('every special and ultimate can connect', () => { for (const id of ROSTER) for (const k of ['s1', 's2', 'ult']) { let hit = false; for (const d of [80, 160, 240, 340]) { const m = make(id, 'titan'); near(m, d); m.f[0].energy = 300; m.step(k === 'ult' ? { ult: true } : { special: true, down: k === 's2' }, none); for (let i = 0; i < 260; i++) m.step(none, none); if (m.stats[0].dmg > 0) hit = true; } assert(hit, id + ' ' + k); } });
test('no infinite: juggles end and stun decays', () => { const m = make('voltage', 'phantom', { time: 60 }); m.f[1].hp = m.f[1].maxHp = 1e6; near(m); let run2 = 0, worst = 0; for (let i = 0; i < 2400; i++) { m.step({ light: i % 4 === 0, heavy: i % 11 === 0, up: i % 23 === 0, right: true }, none); worst = Math.max(worst, m.f[0].combo); } assert(worst < 30, 'combo ' + worst); });
test('timeout awards the healthier fighter; best of three ends', () => { const m = make('frost', 'inferno', { time: 1 }); m.f[1].hp -= 10; let n = 0; while (m.phase !== 'done' && n++ < 5000) { if (m.phase === 'fight' && m.pt === 2) m.f[1].hp -= 10; m.step(none, none); } assert.equal(m.phase, 'done'); assert.equal(m.winner, m.f[0]); assert.equal(m.round, 2); });

// ---- V2: combos and spacing ----
const perform = (id, route, foe, gap, x = 0) => { const m = make(id, foe, { mode: 'training' }); m.f[0].place(x - gap / 2, 0); m.f[1].place(x + gap / 2, 0); m.f[0].energy = 300; const R = new Runner(route), log = []; let n = 0; while (n++ < 900 && !R.failed && !(R.done && !m.f[0].mv && !m.f[0].combo)) { m.step(R.think(...m.f), none); for (const e of m.events) if (e[0] === 'dropped' && !R.done) R.failed = true; else if (e[0] === 'hit') log.push(e); m.events.length = 0; } return { ok: R.done && !R.failed, log, m }; };
test('every combo in the library works against every rival, mid-arena and at the wall', () => { let n = 0; for (const id of ROSTER) for (const c of COMBOS[id]) for (const foe of ROSTER) for (const [gap, x] of [[165, 0], [205, 0], [180, 735]]) { const p = perform(id, c.route, foe, gap, x); assert(p.ok, `${id} ${c.name} v ${foe} at ${x}`); n++; } console.log(`      ${n} performances`); }, 'combos');
test('no two fighters share an attack animation', () => { const seen = new Map(); for (const id of ROSTER) for (const [k, v] of Object.entries(CHARS[id].moves)) { if (v.kind === 'cine') continue; const key = [...v.anim.W, ...v.anim.S].map(p => p.join()).join('|'); assert(!seen.has(key), `${id}.${k} = ${seen.get(key)}`); seen.set(key, id + '.' + k); } console.log(`      ${seen.size} attack animations`); }, 'combos');
test('attacks flow from the current pose, never through a reset', () => { for (const id of ROSTER) { const m = make(id, 'titan', { mode: 'training' }); near(m, 170); m.f[0].energy = 300; const R = new Runner(COMBOS[id][0].route), prev = new Float32Array(14); let jump = 0; for (let i = 0; i < 200; i++) { const f = m.f[0], was = f.mvKey, on = !!f.mv; prev.set(f.core); m.step(R.think(...m.f), none); if (f.mv && on && f.mvKey !== was) for (let k = 0; k < 12; k++) if (k !== 2 && k !== 3) jump = Math.max(jump, Math.abs(f.core[k] - prev[k])); } assert(jump < 45, id + ' pose jumped ' + jump.toFixed(0)); } }, 'combos');
test('a finisher needs three hits and one bar; breaking out costs two', () => { const m = make('voltage', 'frost'); near(m, 160); m.f[0].energy = 100; m.step({ ult: true }, none); assert.equal(m.f[0].mv, null); m.f[1].energy = 200; let broke = false; const R = new Runner(['l1', 'l2', 'l3', 'l4']); for (let i = 0; i < 90; i++) { m.step(R.think(...m.f), { dash: m.f[0].combo === 4 }); broke ||= m.events.some(e => e[0] === 'breaker'); m.events.length = 0; } assert(broke); assert(m.f[1].energy < 60); }, 'combos');
// ---- V3: replays, entrances and ultimates ----
const record = (a, b, o, la = 2, lb = 3) => { const m = new Match({ p1: { id: a }, p2: { id: b, skin: 1 }, ...o }), B = [new Brain(la), new Brain(lb)], R = new Recorder(m); let n = 0; while (m.phase !== 'done' && n++ < 40000) { const i = B[0].think(m.f[0], m), j = B[1].think(m.f[1], m); R.add(i, j); m.step(i, j); R.watch(m); m.events.length = 0; } return { m, rec: JSON.parse(JSON.stringify(R.end())) }; };
test('replays come out exactly as recorded, stay small, and survive seeking', () => {
  let bytes = 0, frames = 0, n = 0, ms = 0; for (const a of ROSTER) for (const b of ROSTER) if (a <= b) { const { m, rec } = record(a, b, { intro: n % 2 ? 'full' : 'short', cine: n % 3 ? 'full' : 'short' }), p = new Player(rec), t = performance.now(); while (p.step()) p.m.events.length = 0; ms += performance.now() - t;
    assert.equal(sum(p.m), sum(m), `${a} v ${b} drifted`); assert(p.faithful); assert.equal(p.m.winner.side, m.winner.side); assert.equal(p.at, rec.frames); bytes += JSON.stringify(rec).length; frames += rec.frames; n++;
    const mid = Math.floor(rec.frames * .6), q = new Player(rec); q.seek(mid); const h = sum(q.m); q.seek(rec.frames); q.seek(mid); assert.equal(sum(q.m), h); assert(rec.moments.length && rec.moments.every(v => v.from < v.to && v.at <= rec.frames)); }
  console.log(`      ${n} replays, ${(bytes / n / 1024).toFixed(1)} KB each, ${(frames / n / 60).toFixed(0)} s of fight replayed in ${(ms / n).toFixed(0)} ms`); assert(bytes / n < 40000);
}, 'v3');
test('moments never overlap and the strongest are kept', () => { const l = best([{ from: 0, to: 100, score: 5 }, { from: 50, to: 150, score: 9 }, { from: 200, to: 260, score: 1 }]); assert.deepEqual(l.map(q => q.score), [9, 1]); }, 'v3');
test('entrances end on the mark, can be skipped, and never change the fight', () => {
  for (const id of ROSTER) for (const intro of ['full', 'short', 'off']) { const m = new Match({ p1: { id }, p2: { id: ROSTER[(ROSTER.indexOf(id) + 1) % 6] }, intro }); let n = 0; while (m.phase === 'intro' && n++ < 400) m.step(none, none); assert(n < 215, 'too long ' + n); while (m.phase !== 'fight') m.step(none, none); m.f.forEach((f, i) => { assert(Math.abs(f.x - (i ? 230 : -230)) < 1 && f.y === 0 && !f.hidden && !f.scene, id + ' ' + intro); assert.equal(f.hp, f.maxHp); }); }
  for (const id of ROSTER) for (const at of [9, 40, 90, 150]) { const m = new Match({ p1: { id }, p2: { id }, intro: 'full' }); for (let i = 0; i < at; i++) m.step(none, none); m.step({ light: true }, none); assert.equal(m.phase, 'ready'); assert(m.f.every((f, i) => f.x === (i ? 230 : -230) && f.y === 0 && !f.hidden)); }
}, 'v3');
test('victories can be skipped', () => { for (const id of ROSTER) { const m = make(id, 'frost', { rounds: 1 }); m.f[1].hp = 0; m.finish(m.f[0], m.f[1], 'ko'); let n = 0; while (m.phase !== 'win') m.step(none, none); while (m.phase === 'win' && n++ < 300) m.step(n > 27 ? { light: true } : none, none); assert(n < 32, id + ' ' + n); } }, 'v3');
test('the first ultimate plays in full, later ones are short, and nobody can interrupt one', () => {
  for (const id of ROSTER) { const m = make(id, 'titan', { mode: 'training' }), len = []; for (let r = 0; r < 2; r++) { near(m, 700); m.f[0].energy = 300; while (m.f[0].mv || m.f[0].state !== 'free' || m.f[1].state !== 'free') m.step(none, none); m.f[0].buf = {}; m.f[0].energy = 300; m.step({ ult: true }, { light: true }); assert(m.cine, id); len.push(m.cine.len); const hp = m.f[0].hp; while (m.cine) m.step(none, { light: true }); assert.equal(m.f[0].hp, hp); run(m, 260); } assert.deepEqual(len, [84, 38], id); }
}, 'v3');
const segd = (a, b, c, d) => { let v = 1e9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const u = i / 4, w = j / 4; v = Math.min(v, Math.hypot(a[0] + (b[0] - a[0]) * u - c[0] - (d[0] - c[0]) * w, a[1] + (b[1] - a[1]) * u - c[1] - (d[1] - c[1]) * w)); } return v; };
test('torsos stay apart in all 36 pairings, everywhere in the arena', () => {
  const J = [newJ(), newJ()], z = { all: [0, 0], wall: [0, 0], air: [0, 0], special: [0, 0], combo: [0, 0], neutral: [0, 0] }; let run = 0, worst = 0;
  for (const [k, a] of ROSTER.entries()) for (const b of ROSTER) if (k % 3 === +PART) { const m = new Match({ p1: { id: a }, p2: { id: b, skin: 1 } }), B = [new Brain(2), new Brain(3)]; let n = 0; run = 0;
    while (m.phase !== 'done' && n++ < 30000) { m.step(B[0].think(m.f[0], m), B[1].think(m.f[1], m)); m.events.length = 0; const [f, g] = m.f; if (m.phase !== 'fight' || f.hidden || g.hidden) continue; solve(f, 1, J[0]); solve(g, 1, J[1]); const [p, q] = J, r = v => 18 * v.c.thick * v.c.scale, bad = segd(p.hip, p.chest, q.hip, q.chest) < (r(f) + r(g)) * .75, either = fn => fn(f) || fn(g);
      const tag = ['all']; if (either(v => Math.abs(v.x) > 740)) tag.push('wall'); if (either(v => v.y < 0)) tag.push('air'); if (either(v => ['special', 'cine'].includes(v.mv?.kind))) tag.push('special'); if (f.combo > 1 || g.combo > 1) tag.push('combo'); if (!either(v => v.mv || v.state !== 'free')) tag.push('neutral'); for (const t of tag) { z[t][0]++; if (bad) z[t][1]++; } run = bad ? run + 1 : 0; worst = Math.max(worst, run); } }
  console.log('      torso overlap: ' + Object.entries(z).map(([k, v]) => `${k} ${(100 * v[1] / Math.max(1, v[0])).toFixed(2)}%`).join(', ') + `; longest ${worst} frames`); assert(z.all[1] / z.all[0] < .03); assert(z.neutral[1] / z.neutral[0] < .004); assert(z.wall[1] / Math.max(1, z.wall[0]) < .05); assert(worst < 45);
}, 'spacing');

// ---- V4: the story ----
if (SUITE === 'story') {
  globalThis.addEventListener ??= () => {}; globalThis.document ??= { getElementById: () => null, addEventListener() {}, createElement: () => ({ getContext: () => null, style: {} }) }; const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  await import('../src/render/cast.js'); await import('../src/render/realms.js');
  const { audit } = await import('../src/story/check.js'), { CHAPTERS } = await import('../src/story/chapters.js'), { Duel } = await import('../src/story/duel.js'), S = await import('../src/core/save.js'), { readFileSync, existsSync } = await import('node:fs'), { lines } = await import('../src/story/script.js'), KEY = 'stick-collision:v1', at = p => fileURLToPath(new URL(p, import.meta.url));
  test('the story has no loose ends: every line, person, place, pose and reward exists and is used', () => { const f = audit(); assert.equal(f.length, 0, f.join('\n')); assert.equal(CHAPTERS.length, 8); }, 'story');
  test('every line has a recording', () => { const none = lines().filter(l => !existsSync(at(`../media/voice/${l.pack}/${l.id}.mp3`))).map(l => l.key); assert.equal(none.length, 0, none.join(' ')); console.log(`      ${lines().length} recordings`); }, 'story');
  test('a V3 save opens in V4 with nothing lost, and the story starts fresh', () => { const got = JSON.parse(JSON.parse(readFileSync(at('./save-v3.json'), 'utf8'))[KEY]); box[KEY] = JSON.stringify(got); S.load(); for (const k of ['xp', 'stats', 'ach', 'wonWith', 'campaign', 'skins']) assert.deepEqual(S.save[k], got[k], k); assert.deepEqual(S.save.settings.keys, got.settings.keys); assert.equal(S.save.settings.ambience, got.settings.sfx); assert.equal(S.save.settings.voice, .9); assert.deepEqual(S.save.story.done, {}); assert(!S.isOpen('arena', 'meridian') && S.isOpen('char', 'inferno')); }, 'story');
  const duel = (def, C, skill, level, own) => { S.save.story.level = level; const d = new Duel(def, 'ch' + C.n, { swapped() {}, stood() {} }, () => {}); d.count = 1; d.setup(); const m = new Match(d.config()), B = [new Brain(skill), new Brain(d.fightLevel)]; let n = 0; while (m.phase !== 'done' && n++ < 60 * 400) { const i = own ? own(m) : B[0].think(m.f[0], m), j = B[1].think(m.f[1], m); d.before(m); m.step(i, j); d.watch(m); m.events.length = 0; } assert.equal(m.phase, 'done', `ch${C.n} ${def.goal}: never ends`); assert(d.over, `ch${C.n} ${def.goal}: nobody decided`); return d.over === 'won'; };
  test('every story fight can be won, and always comes to an end', () => { const say = []; for (const C of CHAPTERS) for (const [k, def] of C.nodes) if (k === 'fight') { const still = ['quiet', 'peace'].includes(def.rule.type), won = [0, 1, 2].map(l => { let w = 0; for (let i = 0; i < 8; i++) w += duel(def, C, 2, l, still ? () => ({ down: true }) : null); return w; }); say.push(`ch${C.n} ${def.rule.type} ${won.join('/')}`); assert(won[0] >= 2, `ch${C.n} ${def.goal}: too hard on Gentle, ${won}`); } console.log('      wins out of 8 on Gentle/Normal/Fierce, ordinary CPU playing: ' + say.join(', ')); }, 'story');
  if (!process.exitCode) setTimeout(() => process.exit(0), 50);
}
const wins = {}, games = {}; ROSTER.forEach(r => wins[r] = games[r] = 0); let secs = 0, cnt = 0, combo = 0;
const play = (a, b, la, lb) => {
  const m = new Match({ p1: { id: a }, p2: { id: b } }), A = new Brain(la), B = new Brain(lb); let n = 0;
  while (m.phase !== 'done' && n++ < 60 * 900) {
    m.step(A.think(m.f[0], m), B.think(m.f[1], m)); m.events.length = 0;
    for (const f of m.f) { if (!(Number.isFinite(f.x + f.y + f.hp + f.pose[1]) && Math.abs(f.x) <= 831 && f.y <= 0 && f.energy >= 0 && f.energy <= 300 && f.stamina <= 100)) assert.fail(`bad state ${a} v ${b}: x${f.x} y${f.y} hp${f.hp} e${f.energy} s${f.stamina} ${f.mvKey}`); }
  }
  assert.equal(m.phase, 'done', a + ' v ' + b + ' stuck in ' + m.phase); secs += n / 60 / m.round; cnt++; combo = Math.max(combo, m.stats[0].combo, m.stats[1].combo); return m;
};
test('CPU v CPU never sticks or corrupts state', () => { for (const [k, a] of ROSTER.entries()) for (const b of ROSTER) if (a !== b && k === +PART) for (let i = 0; i < N; i++) { const m = play(a, b, 2, 2); games[a]++; games[b]++; wins[m.winner.id]++; } }, 'balance');
if (SUITE === 'balance') process.send?.({ wins, games, secs, cnt, combo });
test('CPU mirror matches at neighbouring levels finish', () => { const [hi, lo] = [[1, 0], [2, 1], [3, 2]][PART % 3]; let w = 0, g = 0; for (const [k, a] of ROSTER.entries()) if (k % 2 === (PART > 2 ? 1 : 0)) for (let i = 0; i < N; i++) { const side = i % 2, m = side ? play(a, a, lo, hi) : play(a, a, hi, lo); g++; if (m.winner.side === side) w++; } process.send?.({ w, g, level: PART % 3 }); }, 'levels');

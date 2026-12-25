// Made fighters: the file format, the abilities, and that nothing in a file can hurt the game. node tests/forge.mjs
import assert from 'node:assert/strict';
import { Match } from '../src/game/match.js';
import { Brain } from '../src/game/ai.js';
import { CHARS, ROSTER } from '../src/game/characters.js';
import { enlist } from '../src/game/forge.js';
import { ARTS, ENERGIES, ENERGY } from '../src/game/arts.js';
import { clean, read, pack, chance, words, colour, balance, spent, PRESETS, PARTS, BUDGET, SHAPE, STATS, TEXT, MAX_PACK } from '../src/game/format.js';
import { COMBOS, Runner } from '../src/game/combos.js';
import { Recorder, Player } from '../src/core/replay.js';
let s = 11; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; Math.random = rnd;
const none = {}, test = (n, f) => { f(); console.log('  ok  ' + n); };
const make = (spec, o = {}) => { const m = new Match({ p1: { spec }, p2: { id: 'titan' }, time: 90, ...o }); while (m.phase !== 'fight') m.step(none, none); m.events.length = 0; return m; };
const finite = m => m.f.every(f => [f.x, f.y, f.vx, f.vy, f.hp, f.energy, f.stamina, ...f.pose].every(Number.isFinite));
const base = o => clean({ ...PRESETS[0], ...o }), power = o => base({ power: { ...PRESETS[0].power, ...o } });

test('cleaning is stable, complete and inside the budget', () => { for (let i = 0; i < 400; i++) { const d = chance(), e = clean(d); assert.deepEqual(d, e); assert.deepEqual(clean(JSON.parse(JSON.stringify(d))), d); assert.equal(spent(d.stats), BUDGET); } });
test('balanced attributes always add up, sandbox ones stay in range', () => { for (let i = 0; i < 300; i++) { const raw = {}; for (const q of STATS) raw[q.id] = (rnd() * 90 - 30) | 0; const b = balance(raw, false), x = balance(raw, true); assert.equal(spent(b), BUDGET); assert(Object.values(b).every(v => v >= 1 && v <= 9)); assert(Object.values(x).every(v => v >= 1 && v <= 20)); } });
test('files survive a round trip, alone and together', () => { const l = [chance(), chance(), chance()]; assert.deepEqual(read(pack([l[0]])).ok, [l[0]]); assert.deepEqual(read(pack(l)).ok, l); });
test('bad files are refused in plain words', () => { for (const t of ['', ' ', '{', 'null', '[]', '7', '"x"', '{}', '{"format":"x"}', '{"fighters":[1,null,"a"]}', 'x'.repeat(600000), undefined, null, 5]) { const r = read(t); assert(r.error && !r.ok, String(t).slice(0, 20)); } assert(read(JSON.stringify({ format: 'stick-collision/fighters', fighters: Array(60).fill(PRESETS[0]) })).ok.length === MAX_PACK); });
test('hostile text never becomes markup and never outgrows its box', () => { for (const t of ['<img src=x onerror=alert(1)>', '"><script>alert(1)</script>', "' onclick='x", '\u202eevil\u0000\n\t', '<'.repeat(9000), '\ud800', '👾'.repeat(200)]) { const d = clean({ name: t, title: t, story: t, phrase: t, lines: { enter: t, win: t }, power: { n1: t } }); for (const v of [d.name, d.title, d.story, d.phrase, d.lines.enter, d.power.n1]) { assert(!/[<>"'`\u0000-\u001f\u202a-\u202e]/.test(v), v); } assert([...d.name].length <= TEXT.name && [...d.story].length <= TEXT.story); } });
test('nonsense in every field still gives a legal fighter who can fight', () => {
  const junk = [null, undefined, NaN, Infinity, -1e308, '', 'constructor', '__proto__', 'toString', [], {}, [[]], true, 1e9, '#zzz', () => 1, { toString: () => { throw Error('no'); } }], one = () => junk[rnd() * junk.length | 0], keys = Object.keys(PRESETS[0]);
  for (let i = 0; i < 500; i++) { const o = JSON.parse(JSON.stringify(PRESETS[i % 6])); for (const k of keys) { if (rnd() < .3) o[k] = one(); else if (o[k] && typeof o[k] === 'object') for (const j in o[k]) if (rnd() < .4) o[k][j] = one(); } const d = clean(o); assert.equal(spent(d.stats), BUDGET); assert(ARTS[d.power.s1].slot === 's1' && ENERGIES.includes(d.power.energy)); for (const k in SHAPE) assert(d.shape[k] >= SHAPE[k][0] && d.shape[k] <= SHAPE[k][1]); if (i % 25 === 0) { const m = make(d), A = new Brain(2), B = new Brain(2); for (let n = 0; n < 500; n++) m.step(A.think(m.f[0], m), B.think(m.f[1], m)); assert(finite(m)); } }
  const p = JSON.parse('{"format":"stick-collision/fighter","__proto__":{"polluted":1},"look":{"__proto__":{"x":1},"constructor":{"prototype":{"y":1}}}}'); clean(p); assert.equal({}.polluted, undefined); assert.equal({}.y, undefined); assert(Object.keys(clean({ evil: 1, name: 'A' })).every(k => k in PRESETS[0]));
});
test('colours are always readable outlines', () => { for (const c of ['#000000', '#00000f', '#010101', 'red', null, '#12', '#ABCDEF', 'javascript:1']) assert(/^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/.test(colour(c, '#000000')), c); });
test('every ability connects, in every energy, for every way of moving', () => {
  for (const k in ARTS) for (const [i, en] of ENERGIES.entries()) { const slot = ARTS[k].slot, d = base({ power: { ...PRESETS[0].power, energy: en, [slot]: k }, style: { ...PRESETS[0].style, gait: PARTS.gait[i % 6].id } }); let hit = 0; for (const x of [80, 170, 250, 340]) { if (hit) break; const m = make(d); m.f[0].x = -x / 2; m.f[1].x = x / 2; m.f[0].energy = 300; m.step(slot === 'ult' ? { ult: true } : { special: true, down: slot === 's2' }, none); for (let n = 0; n < 300; n++) m.step(none, none); assert(finite(m), k); if (m.stats[0].dmg > 0) hit = 1; } assert(hit, `${k} ${en}`); }
});
test('each energy really behaves differently', () => {
  const seen = new Map(); for (const en of ENERGIES) { const m = make(power({ energy: en, s1: 'orb' })); m.f[0].x = -200; m.f[1].x = 140; const log = []; m.step({ special: true }, none); for (let n = 0; n < 110; n++) { m.step(none, none); const e = m.f[1]; log.push(Math.round(e.x), Math.round(e.y), e.hp.toFixed(1), e.chill > 0, Math.round(m.f[0].energy), !!m.shots[0]?.veil); } const k = log.join(); assert(!seen.has(k), `${en} = ${seen.get(k)}`); seen.set(k, en); }
  const wear = en => { const m = make(power({ energy: en, s1: 'orb' })); m.f[0].x = -200; m.f[1].x = 140; m.step({ special: true }, { down: true }); for (let n = 0; n < 70; n++) m.step(none, { down: true }); return m.f[1].stamina; }; assert(wear('crystal') < wear('light')); assert(ENERGIES.every(e => ENERGY[e].trait && ENERGY[e].note));
});
test('every listed string can be performed', () => { let bad = []; for (const p of [...PRESETS, ...Array.from({ length: 14 }, () => chance())]) { const id = enlist(p); assert(COMBOS[id].length >= 4, p.name); for (const c of COMBOS[id]) { let ok = 0; for (const gap of [92, 110]) { const m = make(p, { mode: 'training' }); m.f[0].x = -gap / 2; m.f[1].x = gap / 2; m.f[0].energy = m.f[0].eMax; const r = new Runner(c.route); for (let n = 0; n < 420 && !r.done && !r.failed; n++) m.step(r.think(m.f[0], m.f[1]), none); if (r.done) { ok = 1; break; } } if (!ok) bad.push(`${p.style.gait} ${c.route.join(' ')}`); } } assert(bad.length === 0, bad.join('\n')); });
test('a recording carries its fighters and plays back exactly', () => {
  for (let i = 0; i < 6; i++) { const cfg = { p1: { spec: chance() }, p2: { spec: PRESETS[i] }, rounds: 1, seed: 900 + i }, m = new Match(cfg), A = new Brain(2), B = new Brain(2), R = new Recorder(m); let n = 0; while (m.phase !== 'done' && n++ < 9000) { const a = A.think(m.f[0], m), b = B.think(m.f[1], m); R.add(a, b); m.step(a, b); m.events.length = 0; } const rec = JSON.parse(JSON.stringify(R.end())); const P = new Player(rec); while (P.step()) P.m.events.length = 0; const q = P.m; assert(P.faithful); assert.equal(q.frames, m.frames); assert.equal(q.f[0].hp, m.f[0].hp); assert.equal(q.f[1].x, m.f[1].x); }
});
test('the six are still exactly six', () => { assert.equal(ROSTER.length, 6); assert(ROSTER.every(id => !CHARS[id].spec)); });

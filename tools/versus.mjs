// Compares two builds fairly on a computer that is also doing other things: one browser, short segments that alternate
// between the builds, several rounds, medians at the end. Takes about three minutes. Run it alone.
// node tools/versus.mjs distA distB [rounds] [seconds]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path'; import { cpus } from 'node:os';
const [A, B, rounds = '3', secs = '5'] = process.argv.slice(2), srv = [await host(resolve(A)), await host(resolve(B))], b = await launch({ width: 1920, height: 1080 }), log = {}; const med = l => [...l].sort((a, b) => a - b)[l.length >> 1];
const busy = () => cpus().reduce((s, c) => { const t = c.times, all = t.user + t.nice + t.sys + t.idle + t.irq; return [s[0] + all, s[1] + all - t.idle]; }, [0, 0]);
try {
  for (let k = 0; k < +rounds; k++) for (const [arena, p, q] of [['temple', 'phantom', 'titan'], ['neon', 'voltage', 'inferno'], ['volcano', 'frost', 'inferno'], ['void', 'shadow', 'frost']]) for (const i of k % 2 ? [1, 0] : [0, 1]) {
    await b.open(srv[i].url); await b.wait(300); const c0 = busy();
    const r = await b.eval(`(async () => { let sd = 7; Math.random = () => { sd = (sd + 0x6d2b79f5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const { app, save, Brain } = __sc; save.settings.quality = 1; app.apply(); const s = { mode: 'quick', solo: true, fightLevel: 3, count: 0, arena: '${arena}', p1: { id: '${p}', skin: 0 }, p2: { id: '${q}', skin: 0 }, setup() {}, config() { return { p1: this.p1, p2: this.p2, mode: 'quick', rounds: 9, time: 90, label: '', intro: 'off' }; } };
      if (app.enter) { app.enter(s); while (app.busy || app.scene !== 'fight' || app.paused) await new Promise(r => setTimeout(r, 16)); } else app.fight(s); app.brains = [new Brain(3), new Brain(3)]; const m = app.m; while (m.phase !== 'fight') m.step({}, {}); m.f.forEach(f => f.energy = 200); await new Promise(r => setTimeout(r, 700));
      const d = [], js = [], real = __sc.r.draw.bind(__sc.r); __sc.r.draw = (...a) => { const t = performance.now(); real(...a); js.push(performance.now() - t); }; let last = performance.now(); const end = last + ${secs}000; while (last < end) { await new Promise(requestAnimationFrame); const n = performance.now(); d.push(n - last); last = n; m.f.forEach(f => { if (f.hp < 30) f.hp = f.maxHp; }); } d.sort((a, b) => a - b); js.sort((a, b) => a - b); return { fps: 1000 * d.length / d.reduce((a, b) => a + b), p95: d[d.length * .95 | 0], late: 100 * d.filter(v => v > 25).length / d.length, worst: d.at(-1), draw: js[js.length >> 1] }; })()`);
    const c1 = busy(); (log[arena] ??= [[], []])[i].push({ ...r, cpu: 100 * (c1[1] - c0[1]) / (c1[0] - c0[0]) });
  }
  const T = {}; for (const a in log) for (const i of [0, 1]) { const L = log[a][i], g = k => +med(L.map(v => v[k])).toFixed(1); T[`${a} ${i ? 'B' : 'A'}`] = { fps: g('fps'), 'fps range': L.map(v => v.fps.toFixed(0)).join(' '), p95: g('p95'), 'late %': g('late'), 'worst of all': +Math.max(...L.map(v => v.worst)).toFixed(0), drawMs: g('draw'), 'cpu %': g('cpu') }; } console.log('A =', A, ' B =', B); console.table(T); if (b.errors.length) console.log(b.errors[0]);
} finally { await b.close(); srv.forEach(s => s.close()); }

// Real frame times in a real browser: two Expert CPUs fight in each arena while every display frame is timed.
// node tools/perf.mjs [dist folder] [tier 0-3] [seconds per arena] [width] [height] [arena,arena]
// a last argument p1:p2 chooses the fighters; @0 to @5 are the Workshop's guests
// Runs one browser at a time on purpose: two at once would share the GPU and spoil the numbers.
import { host, launch } from './browser.mjs';
import { resolve } from 'node:path';
const [dir = resolve(import.meta.dirname, '../dist'), tier = '1', secs = '12', W = '1920', H = '1080', list = 'temple,neon,volcano,void', who = ''] = process.argv.slice(2);
const srv = await host(dir), b = await launch({ width: +W, height: +H }), out = {};
try {
  await b.open(srv.url); await b.wait(1200);
  const gpu = await b.eval(`(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); })()`); console.log(gpu);
  await b.eval(`(() => { let s = 7; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()`);
  const pairs = [['phantom', 'titan'], ['voltage', 'inferno'], ['frost', 'inferno'], ['shadow', 'frost']];
  for (const arena of list.split(',')) {
    const [p1, p2] = who ? who.split(':') : pairs[Math.max(0, ['temple', 'neon', 'volcano', 'void', 'well', 'ysmere', 'meridian'].indexOf(arena)) % 4];
    const r = await b.eval(`(async () => {
      const { app, save, Brain, UI } = __sc; save.settings.quality = ${tier}; app.apply();
      const s = { mode: 'quick', solo: true, fightLevel: 3, arena: '${arena}', ...(() => { const q = id => id[0] === '@' ? __sc.forge.entrant(__sc.format.PRESETS[+id.slice(1)]) : { id, skin: 0 }; return { p1: q('${p1}'), p2: q('${p2}') }; })(), setup() {}, config() { return { p1: this.p1, p2: this.p2, mode: 'quick', rounds: 9, time: 90, label: '', intro: 'off' }; } };
      if (app.enter) { app.enter(s); while (app.busy || app.scene !== 'fight' || app.paused) await new Promise(r => setTimeout(r, 16)); } else app.fight(s); // the way a player gets there
      app.brains = [new Brain(3), new Brain(3)]; const m = app.m; while (m.phase !== 'fight') m.step({}, {}); m.f.forEach(f => f.energy = 200); await new Promise(r => setTimeout(r, 1500));
      const dt = []; let last = performance.now(); const end = last + ${secs}000, js = []; const real = __sc.r.draw.bind(__sc.r); __sc.r.draw = (...a) => { const t = performance.now(); real(...a); js.push(performance.now() - t); };
      await new Promise(done => { const f = t => { const n = performance.now(); dt.push(n - last); last = n; m.f.forEach(q => { if (q.hp < 30) q.hp = q.maxHp; }); n < end ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
      delete __sc.r.draw; dt.shift(); const S = [...dt].sort((a, b) => a - b), J = js.sort((a, b) => a - b), q = (A, v) => +A[Math.floor((A.length - 1) * v)].toFixed(1);
      return { fps: +(1000 * dt.length / dt.reduce((a, b) => a + b)).toFixed(1), p50: q(S, .5), p95: q(S, .95), p99: q(S, .99), worst: q(S, 1), late: (100 * dt.filter(v => v > 25).length / dt.length).toFixed(1) + '%', stalls: dt.filter(v => v > 100).length, drawMs: q(J, .5), drawP99: q(J, .99), canvas: __sc.r.cv.width + 'x' + __sc.r.cv.height };
    })()`); out[arena] = r;
  }
  console.table(out); if (b.errors.length) console.log('ERRORS', b.errors.slice(0, 5));
} finally { await b.close(); srv.close(); }

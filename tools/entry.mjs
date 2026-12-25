// What a player feels on the way into a fight: time to the title, time behind the curtain, and the worst frame of the
// first seconds, each from a brand new browser profile. Run it alone. node tools/entry.mjs [dist folder] [seconds]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path';
const [dir = resolve(import.meta.dirname, '../dist'), secs = '9'] = process.argv.slice(2), srv = await host(resolve(dir)), rows = {};
for (const [p, q, arena] of [['shadow', 'frost', 'void'], ['titan', 'phantom', 'neon'], ['voltage', 'inferno', 'volcano']]) {
  const b = await launch({ width: 1920, height: 1080 }); try {
    const t0 = Date.now(); await b.open(srv.url); const boot = Date.now() - t0; await b.wait(600);
    const o = await b.eval(`(async () => { const { app, save, Brain } = __sc; save.unlockAll = true; save.settings.quality = 1; app.apply(); const s = { mode: 'quick', solo: true, fightLevel: 3, count: 0, arena: '${arena}', p1: { id: '${p}', skin: 0 }, p2: { id: '${q}', skin: 0 }, setup() {}, config() { return { p1: this.p1, p2: this.p2, mode: 'quick', rounds: 9, time: 90, label: '', intro: 'full' }; } };
      const t = performance.now(); app.enter(s); while (app.scene !== 'fight' || app.paused) await new Promise(requestAnimationFrame); const load = performance.now() - t; app.brains = [new Brain(3), new Brain(3)]; app.m.f.forEach(f => f.energy = 300); const d = []; let last = performance.now(), end = last + ${secs}000, ults = 0, was = null; while (last < end) { const n = await new Promise(requestAnimationFrame); d.push(n - last); last = n; const c = app.m.cine; if (c && c !== was) ults++; was = c; } d.shift(); d.sort((a, b) => b - a); return { load, worst: d[0], second: d[1], over50: d.filter(v => v > 50).length, fps: 1000 / (d.reduce((a, b) => a + b) / d.length), ults }; })()`);
    rows[`${p} v ${q}, ${arena}`] = { bootMs: boot, curtainMs: Math.round(o.load), fps: +o.fps.toFixed(1), worst: +o.worst.toFixed(0), second: +o.second.toFixed(0), 'over 50 ms': o.over50, ultimates: o.ults }; if (b.errors.length) console.log(b.errors[0]);
  } finally { await b.close(); }
}
console.table(rows); srv.close();

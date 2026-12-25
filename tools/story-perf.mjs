// Frame times inside the story: every spot is timed for a few seconds from the moment it appears, speech and music on.
// node tools/story-perf.mjs [ch.node,ch.node,...] [tier 0-3] [seconds each] [width] [height]      Run it with nothing else going on.
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path';
const [list = '1.0,1.1,2.5,3.0,4.3,5.0,5.2,6.4,7.0,8.4,8.6', tier = '1', secs = '5', W = '1920', H = '1080'] = process.argv.slice(2), srv = await host(resolve(import.meta.dirname, '../dist')), b = await launch({ width: +W, height: +H }), out = {};
try {
  await b.open(srv.url); await b.wait(1200); await b.eval(`(() => { const S = __sc.save; S.settings.quality = ${tier}; __sc.app.apply(); S.story.open = 8; for (let i = 1; i < 9; i++) S.story.done[i] = 1; })()`);
  for (const spot of list.split(',')) { const [ch, node] = spot.split('.'); out[spot] = await b.eval(`(async () => { const { app, STORY } = __sc, nap = n => new Promise(q => setTimeout(q, n)); app.quit(); const t0 = performance.now(); STORY.jump({ ch: ${ch}, node: ${node} }); await nap(60); while (app.busy || !(app.scene === 'story' && app.act?.st)) await nap(16); const load = Math.round(performance.now() - t0), dt = []; let last = performance.now(); const end = last + ${secs}000;
      await new Promise(ok => { const f = () => { const n = performance.now(); dt.push(n - last); last = n; n < end ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); dt.shift(); const s = [...dt].sort((x, y) => x - y), q = v => +s[Math.floor((s.length - 1) * v)].toFixed(1);
      return { ready: load + ' ms', fps: +(1000 * dt.length / dt.reduce((x, y) => x + y)).toFixed(1), p95: q(.95), p99: q(.99), worst: q(1), late: (100 * dt.filter(v => v > 25).length / dt.length).toFixed(1) + '%', stalls: dt.filter(v => v > 100).length, heapMB: Math.round(performance.memory?.usedJSHeapSize / 1048576) }; })()`); }
  console.table(out); if (b.errors.length) console.log('ERRORS', b.errors.slice(0, 4));
} finally { await b.close(); srv.close(); }

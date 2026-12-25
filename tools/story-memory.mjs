// Opens every chapter, twice round, and checks that what is held in memory stops growing. node tools/story-memory.mjs
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path';
const srv = await host(resolve(import.meta.dirname, '../dist')), b = await launch({ width: 960, height: 540 }), seen = []; try {
  await b.open(srv.url); await b.wait(800); await b.send('HeapProfiler.enable'); await b.eval(`(() => { const S = __sc.save.story; S.open = 8; for (let i = 1; i < 9; i++) S.done[i] = 1; })()`);
  for (let round = 0; round < 3; round++) { for (let ch = 1; ch < 9; ch++) await b.eval(`(async () => { const { app, STORY } = __sc, nap = n => new Promise(q => setTimeout(q, n)); app.quit(); STORY.jump({ ch: ${ch}, node: ${[0, 1, 0][round]} }); await nap(60); while (app.busy || !(app.scene === 'story' && app.act?.st)) await nap(16); await nap(900); })()`); await b.send('HeapProfiler.collectGarbage'); seen.push(+((await b.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(1)); }
  console.log('heap after each time through all eight chapters: ' + seen.join(', ') + ' MB'); if (seen[2] - seen[1] > 6) process.exitCode = 1;
} finally { await b.close(); srv.close(); }

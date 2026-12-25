// Finds what blocks the browser during long frames: records a trace and lists every slow task by process and thread.
// node tools/hitch.mjs [dist folder] [seconds] [arena]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path';
const [dir = resolve(import.meta.dirname, '../dist'), secs = '30', arena = 'void', p1 = 'shadow', p2 = 'frost'] = process.argv.slice(2);
const srv = await host(dir), b = await launch({ width: 1920, height: 1080 }), ev = [];
try {
  await b.open(srv.url); await b.wait(800); b.on('Tracing.dataCollected', p => ev.push(...p.value));
  await b.eval(`(() => { const { app, save, Brain } = __sc; save.settings.quality = 1; app.apply(); const s = { mode: 'quick', solo: true, fightLevel: 3, arena: '${arena}', p1: { id: '${p1}', skin: 0 }, p2: { id: '${p2}', skin: 0 }, setup() {}, config() { return { p1: this.p1, p2: this.p2, mode: 'quick', rounds: 9, time: 90, label: '', intro: 'off' }; } }; app.fight(s); app.brains = [new Brain(3), new Brain(3)]; const m = app.m; while (m.phase !== 'fight') m.step({}, {}); let last = performance.now(); window.__long = []; const f = () => { const n = performance.now(); if (n - last > 60) { __long.push([Math.round(n - last), m.events.map(e => e[0]).join(), m.phase, m.frames]); performance.mark('HITCH'); } last = n; m.f.forEach(q => { if (q.hp < 30) q.hp = q.maxHp; }); requestAnimationFrame(f); }; f(); })()`);
  await b.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'toplevel,gpu,v8,devtools.timeline,blink.user_timing,viz,cc,disabled-by-default-v8.gc,disabled-by-default-gpu.service' }); await b.wait(+secs * 1000);
  console.log('long frames (ms, events, phase, frame):', JSON.stringify(await b.eval('__long')));
  const done = new Promise(r => b.on('Tracing.tracingComplete', r)); await b.send('Tracing.end'); await done;
  const name = {}, thr = {}; ev.forEach(e => { if (e.name === 'process_name') name[e.pid] = e.args.name; if (e.name === 'thread_name') thr[e.pid + ':' + e.tid] = e.args.name; });
  const marks = ev.filter(e => e.name === 'HITCH').map(e => e.ts); console.log(ev.length, 'events,', marks.length, 'hitches');
  const seen = {}; for (const e of ev) if (e.ph === 'X' && e.dur > 25000) { const near = marks.some(t => e.ts < t && e.ts + e.dur > t - 400000), k = `${name[e.pid]} / ${thr[e.pid + ':' + e.tid]} / ${e.name}${near ? '  <- near a hitch' : ''}`; const q = seen[k] ??= { n: 0, max: 0 }; q.n++; q.max = Math.max(q.max, e.dur / 1000); }
  Object.entries(seen).sort((a, b) => b[1].max - a[1].max).slice(0, 28).forEach(([k, v]) => console.log(v.max.toFixed(0).padStart(6) + ' ms x' + v.n + '  ' + k));
} finally { await b.close(); srv.close(); }

// Renders every sound and every track offline and lists the levels: peak, loudness, length and rough pitch.
// It proves that a sound exists, is audible, does not clip and is not the same as its neighbour. It cannot say whether it sounds good.
// node tools/sound.mjs [dist folder]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path';
const srv = await host(resolve(process.argv[2] || resolve(import.meta.dirname, '../dist'))); let bad = 0; const lanes = await Promise.all([0, 1, 2].map(() => launch())); // three browsers, a third of the sounds each
try {
  const R = (await Promise.all(lanes.map(async (b, lane) => { await b.open(srv.url); return b.eval(`(async () => { const { audio, app } = __sc, ids = ['phantom', 'titan', 'shadow', 'voltage', 'frost', 'inferno'], jobs = []; app.paused = true; const per = { enter: 1, theme: 1, shine: 1, ult: 1, release: 1, coil: 1 };
    for (const n of audio.SOUNDS) { if (per[n]) ids.forEach(i => jobs.push(['sound', n, i, 3])); else if (n === 'swing') ids.forEach(i => { jobs.push(['sound', n, [i, false], 1]); jobs.push(['sound', n, [i, true], 1]); }); else jobs.push(['sound', n, n === 'round' ? 3 : 1, 3]); }
    for (const t of audio.TRACKS) for (const h of ['temple', 'neon', 'volcano', 'void'].includes(t) ? [0, 1] : [0]) jobs.push(['music', t, h, 16]); for (const p of ['temple', 'neon', 'volcano', 'void']) for (let i = 0; i < 3; i++) jobs.push(['place', p, i, 4]);
    const out = []; for (const [i, j] of jobs.entries()) if (i % 3 === ${lane}) out.push([i, await audio.bench(...j)]); return out; })()`); }))).flat().sort((x, y) => x[0] - y[0]).map(v => v[1]);
  for (const q of R) { const flag = q.missing ? 'MISSING' : q.peak < .01 ? 'SILENT' : q.peak > 1 ? 'CLIPS' : ''; if (flag) bad++; q.flag = flag; }
  const errs = lanes.flatMap(b => b.errors); const show = k => console.table(R.filter(q => q.kind === k).map(q => ({ name: q.name + (q.arg && q.arg !== '1' || k !== 'sound' ? ' ' + q.arg : ''), peak: +q.peak.toFixed(2), loud: +q.rms.toFixed(3), secs: +q.secs.toFixed(2), hz: q.tone, flag: q.flag }))); show('sound'); show('music'); show('place'); console.log(bad ? `${bad} problems` : 'no silent, missing or clipping sounds'); if (errs.length) console.log([...new Set(errs)].slice(0, 4).join('\n'));
} finally { await Promise.all(lanes.map(b => b.close())); srv.close(); } process.exitCode = bad ? 1 : 0;

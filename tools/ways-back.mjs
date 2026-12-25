// Visits the screens on a phone and photographs the way back. node tools/ways-back.mjs <folder> [width height]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path'; import { mkdirSync, writeFileSync } from 'node:fs';
const out = resolve(process.argv[2] || 'shots'), W = +(process.argv[3] || 844), H = +(process.argv[4] || 390); mkdirSync(out, { recursive: true });
const srv = await host(resolve(import.meta.dirname, '../dist')), b = await launch({ width: W, height: H, touch: true });
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true }); await b.open(srv.url); await b.eval(`window.T = __sc; T.save.settings.touch = 'on'; T.save.met.target = 1; T.app.apply(); T.UI.menu()`);
  const q = s => b.eval(`(async () => { for (let i = 0; i < 160 && !document.querySelector('${s}'); i++) await new Promise(r => setTimeout(r, 50)); document.querySelector('${s}').click(); })()`), snap = async n => { await b.wait(750); writeFileSync(resolve(out, n + '.jpg'), await b.shot(80)); };
  for (const k of ['settings', 'how', 'records', 'replays', 'archives', 'story', 'workshop']) { await b.eval('T.UI.menu()'); await q(`[data-k=${k}]`); await snap(k); }
  await b.eval('T.UI.menu()'); await q('[data-k=campaign]'); await q('[data-id=phantom]'); await q('#st'); await snap('campaign-fight'); await b.eval(`T.input.onNav('back')`); await b.wait(300); await q('#s7'); await b.wait(400); await b.eval(`T.input.onNav('back')`); await snap('campaign-carry-on');
  await b.eval('T.UI.menu()'); await q('[data-k=cup]'); await q('[data-id=phantom]'); await q('#st'); await snap('cup-fight'); await b.eval('T.UI.menu()'); await q('[data-k=how]'); await q('#cb'); await snap('combos'); await b.eval('T.UI.menu()'); await q('[data-k=settings]'); await b.eval(`[...document.querySelectorAll('.foot button')].find(e => e.textContent === 'Controls').click()`); await snap('controls');
  console.log(b.errors.length ? b.errors : 'no page errors');
} finally { await b.close(); srv.close(); }

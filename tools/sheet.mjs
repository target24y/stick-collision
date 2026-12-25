// Contact sheets of real rendered frames, stepped one simulation frame at a time so nothing is missed.
// node tools/sheet.mjs out.jpg [dist folder] scene [scene ...]     scene = kind:fighter[:arena][:from-to-step]
// kinds: enter, win, ult, short (later ultimate), ko, fight, arena, idle
import { host, launch } from './browser.mjs'; import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
const [out, dir, ...scenes] = process.argv.slice(2), srv = await host(resolve(dir)), b = await launch({ width: 1280, height: 720 });
try {
  await b.open(srv.url); await b.wait(500); await b.eval('document.fonts.ready.then(() => 1)');
  const url = await b.eval(`(async () => {
    const { app, r, save, Brain } = __sc, rows = []; app.scene = 'stopped'; app.paused = true; const tier = ${process.env.TIER || 2}; save.settings.quality = tier; ${process.env.CALM ? 'save.settings.reduced = true;' : ''} ${process.env.FX ? `save.settings.effects = '${process.env.FX}';` : ''} r.setTier(tier); r.demo = false; r.free = false;
    const foeOf = id => (id === 'titan' ? 'phantom' : 'titan'), TW = ${process.env.TW || 384}, TH = Math.round(TW * 9 / 16), COLS = ${process.env.COLS || 5}; const base = app.m.constructor;
    for (const S of ${JSON.stringify(scenes)}) {
      const [kind, id, arena, span] = S.split(':'), [from, to, step] = (span || { enter: '4-84-8', win: '4-124-12', ult: '4-250-10', short: '4-160-8', ko: '0-150-10', fight: '0-400-20', arena: '0-900-60', idle: '0-600-40' }[kind]).split('-').map(Number), foe = foeOf(id);
      const m = new base({ p1: { id, skin: 0 }, p2: { id: foe, skin: 0 }, rounds: 1, time: 90, mode: 'quick', seed: 5, intro: kind === 'enter' ? 'full' : 'off' }); r.start(m, arena || 'temple'); const brains = [new Brain(3), new Brain(3)], go = (i = {}, j = {}) => { m.step(i, j); r.step(m); };
      if (kind !== 'enter') { while (m.phase !== 'fight') go(); for (let i = 0; i < 40; i++) go(); }
      if (kind === 'ult' || kind === 'short') { m.f[0].energy = 300; if (kind === 'short') m.cined[0] = 1; const d = { phantom: 260, titan: 300, shadow: 330, voltage: 330, frost: 380, inferno: 230 }[id]; m.f[0].place(-d / 2, 0); m.f[1].place(d / 2, 0); for (let i = 0; i < 20; i++) go(); go({ ult: true }); }
      if (kind === 'win' || kind === 'ko') { m.f[0].place(-90, 0); m.f[1].place(90, 0); for (let i = 0; i < 12; i++) go(); m.f[1].hp = 1; go({ heavy: true }); let n = 0; while (m.phase === 'fight' && n++ < 200) go(n % 40 === 0 ? { heavy: true } : {}); if (kind === 'win') while (m.phase !== 'win') go(); }
      const cells = []; let n = 0; for (let t = 0; t <= to; t++) { if (t >= from && (t - from) % step === 0) { r.draw(m, 1); const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.cv, 0, 0, TW, TH); g.fillStyle = '#000'; g.fillRect(0, 0, 150, 15); g.fillStyle = '#ff0'; g.font = '11px monospace'; g.fillText(S.split(':').slice(0, 2).join(' ') + ' ' + t + ' ' + m.phase, 3, 11); cells.push(c); } if (kind === 'fight') go(brains[0].think(m.f[0], m), brains[1].think(m.f[1], m)); else go(); }
      for (let i = 0; i < cells.length; i += COLS) rows.push(cells.slice(i, i + COLS));
    }
    const s = document.createElement('canvas'); s.width = TW * COLS; s.height = TH * rows.length; const g = s.getContext('2d'); rows.forEach((q, y) => q.forEach((c, x) => g.drawImage(c, x * TW, y * TH))); return s.toDataURL('image/jpeg', .84);
  })()`); writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); if (b.errors.length) console.log('ERRORS\n' + [...new Set(b.errors)].slice(0, 6).join('\n')); else console.log('ok', out);
} catch (e) { console.log(String(e).slice(0, 900), b.errors.slice(0, 3).join('\n')); } finally { await b.close(); srv.close(); }

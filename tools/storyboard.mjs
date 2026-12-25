// Draws a contact sheet of the story: one small frame for every spoken line, so staging can be checked at a glance.
// node tools/storyboard.mjs <out folder> [chapter,chapter] [scene letters]
import { host, launch } from './browser.mjs'; import { resolve } from 'node:path'; import { writeFileSync, mkdirSync } from 'node:fs';
const [out = 'boards', chs = '1,2,3,4,5,6,7,8', only = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const srv = await host(resolve(import.meta.dirname, '../dist')), b = await launch({ width: 1280, height: 720 });
try {
  await b.open(srv.url); await b.wait(900);
  for (const ch of chs.split(',').map(Number)) {
    const url = await b.eval(`(async () => { const { app, r, story } = __sc, C = story.CHAPTERS[${ch} - 1], shots = [], W = 426, H = 240; app.paused = true; app.scene = 'load';
      for (const id of Object.keys(C.scenes)) { if (${JSON.stringify(only)} && !${JSON.stringify(only)}.includes(id)) continue; let over = false; const s = new story.Scene(r, { text: C.scenes[id] }, 'ch' + C.n, () => over = true); let guard = 0;
        while (!over && guard++ < 9000) { const h = s.h; if (h && !h.over) { for (let i = 0; i < 62; i++) s.st.step(); const L = h.l, sp = s.speaker; if (sp) for (let i = 0; i < 20; i++) { sp.say = 9; s.st.step(); } s.draw(1); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(r.cv, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, H - 34, W, 34); g.fillStyle = '#fff'; g.font = '13px sans-serif'; const w = (L.id + ' ' + L.who + ': ' + L.text).slice(0, 118); g.fillText(w.slice(0, 60), 6, H - 20); g.fillText(w.slice(60), 6, H - 6); shots.push(c); h.stop(); s.gap = 1; } s.step(); if (guard % 60 === 0) await new Promise(q => setTimeout(q)); } if (guard >= 9000) console.error('stuck in ' + C.n + id + ' at row ' + s.i); }
      const cols = 5, c = document.createElement('canvas'); c.width = cols * W; c.height = Math.ceil(shots.length / cols) * H; const g = c.getContext('2d'); shots.forEach((q, i) => g.drawImage(q, i % cols * W, Math.floor(i / cols) * H)); return c.toDataURL('image/jpeg', .8); })()`);
    writeFileSync(resolve(out, `ch${ch}.jpg`), Buffer.from(url.split(',')[1], 'base64')); console.log('chapter', ch);
  }
} finally { if (b.errors.length) console.log(b.errors.slice(0, 5).join('\n')); await b.close(); srv.close(); process.exit(0); }

// Drives the built game in headless Edge or Chrome over the DevTools protocol. No dependencies.
// Used by shots.mjs (stills), film.mjs (footage) and perf.mjs (frame times).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname, sep } from 'node:path';
const FOUND = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const wait = ms => new Promise(r => setTimeout(r, ms));
/** Serve a dist folder on a free local port. */
export function host(dir) {
  const root = resolve(dir), T = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.js': 'text/javascript' };
  return new Promise(ok => { const s = createServer((q, a) => { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; const f = resolve(root, '.' + p); if (!f.startsWith(root + sep) || !existsSync(f)) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); a.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })); });
}
export async function launch({ width = 1280, height = 720, args = [], touch = false, strict = false } = {}) {
  const exe = process.env.BROWSER_EXE || FOUND.find(existsSync); if (!exe) throw Error('No Edge or Chrome found. Set BROWSER_EXE.');
  const dir = mkdtempSync(join(tmpdir(), 'stick-')), proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, `--window-size=${width},${height}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', `--autoplay-policy=${strict ? 'document-user-activation-required' : 'no-user-gesture-required'}`, '--mute-audio', '--force-device-scale-factor=1', '--hide-scrollbars', ...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let b = ''; const t = setTimeout(() => no(Error('Browser did not start: ' + b)), 20000); proc.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) { clearTimeout(t); ok(m[0]); } }); });
  const port = new URL(ws).port; let page; for (let i = 0; i < 50 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(p => p.type === 'page'); if (!page) await wait(100); }
  const sock = new WebSocket(page.webSocketDebuggerUrl), calls = new Map(), errors = [], subs = new Map(); let id = 0; await new Promise(r => sock.addEventListener('open', r, { once: true }));
  sock.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id) { const c = calls.get(m.id); calls.delete(m.id); m.error ? c.no(Error(m.error.message)) : c.ok(m.result); return; } if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value || a.description).join(' ')); subs.get(m.method)?.(m.params); });
  const send = (method, params = {}) => new Promise((ok, no) => { calls.set(++id, { ok, no }); sock.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: touch }); if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return {
    send, errors, wait, on: (m, f) => subs.set(m, f),
    async open(url, ready = 'window.__sc && !window.__sc.app.booting') { await send('Page.navigate', { url }); for (let i = 0; i < 150; i++) { await wait(100); if (await this.eval(`!!(${ready})`).catch(() => false)) return; } throw Error('Page not ready: ' + errors.join('\n')); },
    async eval(src) { const r = await send('Runtime.evaluate', { expression: src, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async key(code, up = true) { await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code }); if (up) await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code }); },
    async shot(q = 82) { return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: q })).data, 'base64'); },
    async close() { try { await Promise.race([send('Browser.close'), wait(1500)]); } catch { /* already gone */ } sock.close(); await wait(400); proc.kill(); for (let i = 0; i < 5; i++) try { rmSync(dir, { recursive: true, force: true }); break; } catch { await wait(400); } }
  };
}

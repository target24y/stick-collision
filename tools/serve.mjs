// Local preview: rebuilds on every page load and serves dist/ on 127.0.0.1 only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { build } from './build.mjs';
const dist = resolve(import.meta.dirname, '../dist'), port = +process.env.PORT || 5178, T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
createServer(async (q, s) => { try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) { p += 'index.html'; console.log(build()); } const f = resolve(dist, '.' + p); if (!f.startsWith(dist + sep)) throw 0; const b = await readFile(f); s.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); } catch (e) { s.writeHead(e?.message && !e.code ? 500 : 404); s.end(String(e?.message || 'Not found')); } }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));

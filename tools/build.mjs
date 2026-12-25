// Zero-dependency production build. Bundles the ES modules into one classic script and inlines it with the
// CSS and font, so dist/index.html works from GitHub Pages, any static host, or a double click.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), src = resolve(root, 'src'), read = p => readFileSync(p, 'utf8');
const sha = t => createHash('sha1').update(t).digest('hex').slice(0, 8), names = d => existsSync(d) ? readdirSync(d).sort() : [], b64 = p => readFileSync(p).toString('base64');
/** Turn media/ into script packs: one for effects, one per chapter of dialogue, one per piece of music. */
function packs(dist) {
  const M = resolve(root, 'media'), out = resolve(dist, 'media'), list = {}, L = {}; mkdirSync(out, { recursive: true });
  const put = (name, files) => { if (!Object.keys(files).length) return; const js = `__stick(${JSON.stringify(name)},${JSON.stringify(files)});`, f = resolve(out, name + '.js'); list[name] = { v: sha(js), kb: Math.round(js.length / 1024) }; if (!existsSync(f) || statSync(f).size !== js.length || readFileSync(f, 'utf8') !== js) writeFileSync(f, js); };
  const all = d => Object.fromEntries(names(d).filter(f => f.endsWith('.mp3')).map(f => [f.slice(0, -4), b64(resolve(d, f))])); put('sfx', all(resolve(M, 'sfx'))); for (const d of names(resolve(M, 'voice'))) put('voice-' + d, all(resolve(M, 'voice', d)));
  const loops = existsSync(resolve(M, 'music/loops.json')) ? JSON.parse(read(resolve(M, 'music/loops.json'))) : {}; for (const n in loops) { if (n.endsWith('-hot') || !existsSync(resolve(M, 'music', n + '.mp3'))) continue; const hot = resolve(M, 'music', n + '-hot.mp3'); put('music-' + n, { a: b64(resolve(M, 'music', n + '.mp3')), ...(existsSync(hot) ? { hot: b64(hot) } : {}) }); L[n] = { secs: loops[n].secs, loop: loops[n].loop }; }
  for (const f of names(out)) if (!list[f.replace(/\.js$/, '')]) rmSync(resolve(out, f)); return { list, L };
}
export function build() {
  const dist = resolve(root, 'dist'); mkdirSync(dist, { recursive: true }); const media = packs(dist);
  const seen = new Map(), out = [], stack = [], id = p => '$' + relative(src, p).replace(/\W/g, '_');
  const visit = p => {
    if (seen.has(p)) return; if (stack.includes(p)) throw Error('Circular import: ' + [...stack, p].map(q => relative(src, q)).join(' > ')); stack.push(p); const names = []; let code = read(p); if (p === resolve(src, 'core/manifest.js')) code = code.replace('MEDIA = {}', 'MEDIA = ' + JSON.stringify(media.list)).replace('LOOPS = {}', 'LOOPS = ' + JSON.stringify(media.L));
    code = code.replace(/^import\s+'([^']+)';?/gm, (_, from) => { visit(resolve(dirname(p), from)); return ''; });
    code = code.replace(/^import\s+(?:\{([^}]+)\}|\*\s+as\s+(\w+))\s+from\s+'([^']+)';?/gm, (_, list, star, from) => { const q = resolve(dirname(p), from); visit(q); if (list) for (const n of list.split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) if (!seen.get(q).includes(n)) throw Error(`${relative(src, p)} imports ${n}, which ${relative(src, q)} does not export`); return star ? `const ${star} = ${id(q)};` : `const {${list.replace(/(\w+)\s+as\s+(\w+)/g, '$1: $2')}} = ${id(q)};`; });
    code = code.replace(/^export\s+\{([^}]+)\};?/gm, (_, l) => { names.push(...l.split(',').map(s => s.trim()).filter(Boolean)); return ''; }).replace(/^(.*;\s*)export\s+\{([^}]+)\};?/gm, (_, a, l) => { names.push(...l.split(',').map(s => s.trim())); return a; });
    code = code.replace(/^export\s+(const|let|class|async function|function)\s+([\w$]+)/gm, (_, k, n) => { names.push(n); return `${k} ${n}`; });
    if (/^\s*(import|export)\s/m.test(code)) throw Error('Unsupported module syntax in ' + relative(src, p)); out.push(`const ${id(p)} = (() => {\n${code}\nreturn { ${[...new Set(names)].join(', ')} };\n})();`); stack.pop(); seen.set(p, names);
  };
  visit(resolve(src, 'main.js')); const js = `'use strict';\n(() => {\n${out.join('\n')}\n})();`; new Function(js);
  const font = 'data:font/ttf;base64,' + readFileSync(resolve(src, 'assets/collision.ttf')).toString('base64'), css = read(resolve(src, 'ui/style.css')).replace('FONT_DATA', font);
  const html = read(resolve(src, 'ui/index.html')).replace('/*CSS*/', () => css).replace('/*JS*/', () => js.replace(/<\/script/g, '<\\/script'));
  for (const f of readdirSync(resolve(root, 'static'))) if (f !== 'sw.js') copyFileSync(resolve(root, 'static', f), resolve(dist, f)); writeFileSync(resolve(dist, 'sw.js'), read(resolve(root, 'static/sw.js')).replace('BUILD', createHash('sha1').update(html).digest('hex').slice(0, 10))); writeFileSync(resolve(dist, '.nojekyll'), ''); writeFileSync(resolve(dist, 'index.html'), html);
  return `dist/index.html ${(html.length / 1024).toFixed(0)} KB, ${seen.size} modules, ${Object.keys(media.list).length} sound packs ${(Object.values(media.list).reduce((a, m) => a + m.kb, 0) / 1024).toFixed(1)} MB`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(build());

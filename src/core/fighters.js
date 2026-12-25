// The fighter library. Kept in a drawer of its own, apart from progress and replays, so none of them can hurt another.
// Every fighter passes through clean() on the way in and again on the way out, whatever wrote it.
import { clean, newUid, read, pack, PRESETS } from '../game/format.js';
const KEY = 'stick-collision:fighters', BENCH = 'stick-collision:bench', MAX = 60;
let list = null, broken = 0;
const own = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), num = v => (Number.isFinite(v) && v > 0 ? v : 0);
/** One shelf entry: the fighter and a few notes about them that are nobody else's business and never exported. */
const entry = (spec, q = {}) => ({ spec, fav: q.fav ? 1 : 0, made: num(q.made) || Date.now(), at: num(q.at) || Date.now(), used: num(q.used), wins: num(q.wins) });
function open() {
  if (list) return list; list = []; broken = 0; let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { broken = 1; }
  const seen = new Set(); for (const q of Array.isArray(raw?.list) ? raw.list.slice(0, MAX) : []) { const s = own(own(q).spec); if (!s.name) { broken++; continue; } const spec = clean(s); if (seen.has(spec.uid)) spec.uid = newUid(); seen.add(spec.uid); list.push(entry(spec, q)); } return list;
}
/** False when the browser has no room or does not allow storage. The list in memory is still right. */
const write = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, list })); return true; } catch { return false; } };
export const shelf = { get list() { return open(); }, get full() { return open().length >= MAX; }, get broken() { open(); return broken; }, max: MAX };
export const find = uid => open().find(q => q.spec.uid === uid) || null;
/** Add or replace. Returns the entry, or null when the shelf is full. */
export function put(spec) { const s = clean(spec), old = find(s.uid); if (old) { old.spec = s; old.at = Date.now(); old.kept = write(); return old; } if (shelf.full) return null; const e = entry(s); list.unshift(e); e.kept = write(); return e; }
export function remove(uid) { open(); list = list.filter(q => q.spec.uid !== uid); return write(); }
export function copy(spec) { const s = clean(spec), base = s.name.replace(/ \d+$/, '').slice(0, 13); let n = 2; while (open().some(q => q.spec.name === `${base} ${n}`)) n++; return put({ ...s, uid: newUid(), name: `${base} ${n}` }); }
export function favour(uid) { const e = find(uid); if (!e) return 0; e.fav = e.fav ? 0 : 1; write(); return e.fav; }
/** Remember that somebody fought, and whether it went well. */
export function fought(uid, won) { const e = find(uid); if (!e) return; e.used++; if (won) e.wins++; write(); }
export const SORTS = { recent: ['Last edited', (a, b) => b.at - a.at], name: ['Name', (a, b) => a.spec.name.localeCompare(b.spec.name)], used: ['Most played', (a, b) => b.used - a.used || b.at - a.at], made: ['First made', (a, b) => a.made - b.made] };
export const FILTERS = { all: ['Everyone', () => true], fav: ['Favourites', q => q.fav], balanced: ['Balanced', q => q.spec.kind === 'balanced'], sandbox: ['Sandbox', q => q.spec.kind === 'sandbox'] };
export const search = (text, sort = 'recent', filter = 'all') => { const t = String(text || '').toLowerCase().trim(); return open().filter(q => FILTERS[filter][1](q) && (!t || [q.spec.name, q.spec.title, q.spec.alias, q.spec.realm, q.spec.power.energy].some(s => (s || '').toLowerCase().includes(t)))).sort(SORTS[sort][1]); };
/** Take in the text of a file. Same fighter twice is one fighter; a different one with the same number gets a new number. */
export function take(text) {
  const got = read(text); if (got.error) return { error: got.error }; const added = [], same = []; let left = 0;
  for (const s of got.ok) { const old = find(s.uid); if (old && JSON.stringify(old.spec) === JSON.stringify(s)) { same.push(s.name); continue; } const e = put(old || PRESETS.some(p => p.uid === s.uid) ? { ...s, uid: newUid() } : s); if (e) added.push(e); else left++; }
  return { added, same, left, note: got.note };
}
export const give = specs => pack(specs.map(clean));
export const fileName = s => (s.name.normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'fighter') + '.fighter.json';
// ---- the unfinished one on the bench, so that testing, a refresh or a flat battery never loses it ----
export function bench(spec) { try { if (spec === null) localStorage.removeItem(BENCH); else if (spec) localStorage.setItem(BENCH, JSON.stringify(spec)); else { const r = localStorage.getItem(BENCH), s = r && JSON.parse(r); return s && typeof s === 'object' && s.name ? clean(s) : null; } } catch { /* storage unavailable */ } return null; }
export const forget = () => { list = null; };

// Looks over the whole story for loose ends: missing lines, people, places, poses and rewards. Used by the tests.
import { CHAPTERS } from './chapters.js';
import { faults, parse, isLine, Scene } from './director.js';
import { line, lines } from './script.js';
import { LORE, TIMELINE, TIES, MAP } from './lore.js';
import { CHARS } from '../game/characters.js';
import '../game/target.js';
import { PROPS } from '../render/props.js';
import { PLATES } from '../render/plates.js';
import { ARENAS } from '../render/arenas.js';
import { RULES, MEDALS } from './duel.js';
export function audit() {
  const out = [], used = new Set(), items = new Set(), say = s => out.push(s);
  for (const C of CHAPTERS) {
    const pack = 'ch' + C.n, use = (id, where) => { if (!line(`${pack}/${id}`)) say(`${where}: no line ${id}`); used.add(`${pack}/${id}`); }; if (!PLATES[C.plate]) say(`${pack}: no plate ${C.plate}`); if (!ARENAS[C.place]) say(`${pack}: no place ${C.place}`);
    for (const id in C.scenes) { for (const f of faults(C.scenes[id], pack)) say(`${pack} scene ${id}: ${f}`); for (const row of parse(C.scenes[id])) for (const c of row) if (isLine(c[0])) used.add(`${pack}/${c[0]}`); if (!C.nodes.some(n => n[0] === 'scene' && n[1] === id)) say(`${pack} scene ${id} is never shown`); }
    C.nodes.forEach(([k, d], i) => { const at = `${pack} piece ${i} (${k})`; if (k === 'scene') { if (!C.scenes[d]) say(`${at}: no scene ${d}`); return; } if (!CHARS[d.hero]) say(`${at}: no hero ${d.hero}`); if (!ARENAS[d.place]) say(`${at}: no place ${d.place}`); if (!d.goal || !d.how && k !== 'walk') say(`${at}: no instructions`);
      for (const l of [d.open, d.near, ...(d.voices || []), ...(d.answers || []), ...(d.calls || [])].filter(Boolean).join(' ').split(' ').filter(Boolean)) use(l, at); for (const [n] of d.cast || []) { const key = n.split(':')[0]; if (key[0] === '@' ? !CHARS[key.slice(1)] : !PROPS[key]) say(`${at}: nothing called ${n}`); }
      if (k === 'walk') for (const [n, x, l, id] of d.items) { items.add(id); if (n[0] === '@' ? !CHARS[n.slice(1)] : !PROPS[n.split(':')[0]]) say(`${at}: nothing called ${n}`); l.split(' ').forEach(q => use(q, at)); if (!LORE.some(L => L.find === id)) say(`${at}: ${id} is not in the Archives`); }
      if (k === 'fight') { if (!RULES[d.rule.type]) say(`${at}: no rule ${d.rule.type}`); if (!CHARS[d.foe.id]) say(`${at}: no foe`); for (const [, l] of d.barks) use(l, at); } });
  }
  for (const l of lines()) if (!['core', 'workshop', 'target'].includes(l.pack) && !used.has(l.key)) say(`${l.key} is never heard`);
  for (const L of LORE) { if (L.find && !items.has(L.find)) say(`lore ${L.id}: nothing to find`); if (L.plate && !PLATES[L.plate]) say(`lore ${L.id}: no plate`); if (L.prop && !PROPS[L.prop]) say(`lore ${L.id}: no prop ${L.prop}`); if (L.who && !CHARS[L.who]) say(`lore ${L.id}: no person`); if (L.place && !ARENAS[L.place]) say(`lore ${L.id}: no place`); }
  for (const T of TIMELINE) if (T.plate && !PLATES[T.plate]) say(`timeline: no plate ${T.plate}`); for (const T of TIES) for (const k of T.slice(0, 2)) if (!LORE.some(L => L.id === k)) say(`tie: nobody called ${k}`); for (const M of MAP) if (!LORE.some(L => L.id === M.lore)) say(`map: no entry ${M.lore}`);
  const plates = new Set(CHAPTERS.flatMap(C => Object.values(C.scenes).flatMap(t => parse(t).flat().filter(c => c[0] === 'plate').map(c => c[1])))); for (const p in PLATES) if (!plates.has(p)) say(`plate ${p} is never shown`); return out;
}
export const lineKeys = pack => lines().filter(l => l.pack === pack).map(l => l.key);
export { MEDALS, CHAPTERS, LORE };
export { Scene };

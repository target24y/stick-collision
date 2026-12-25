// The fighter file. A made fighter is only ever data: words, colours, numbers inside a range and names from the lists
// below. clean() is the single door in. It builds a new object from known fields and never copies one across, so a
// broken, hostile or future file can lose details but cannot add anything, run anything or stop the game.
import { ARTS, ARTS_OF, ENERGY, ENERGIES } from './arts.js';
export const FORMAT = 'stick-collision/fighter';
export const VERSION = 1;
export const MAX_FILE = 64 * 1024;
export const MAX_PACK = 40;
const list = rows => rows.split('\n').map(r => r.trim()).filter(Boolean).map(r => { const [id, name, note = ''] = r.split('|').map(s => s.trim()); return { id, name, note }; });
/** Everything that is chosen from a list. The editor, the validator and the documentation all read this. */
export const PARTS = {
  gait: list(`phantom | Drifting | Long spirals and sliding steps
    titan | Grounded | Few movements, every one from the floor
    shadow | Weightless | Hovers, folds, arrives early
    voltage | Coiled | Tight guard, straight lines, quick hands
    frost | Upright | A dancer's balance and long legs
    inferno | Swinging | Huge arcs from floor to ceiling`),
  temper: list(`calm | Calm
    eager | Eager
    proud | Proud
    wary | Wary
    playful | Playful
    cold | Cold`),
  body: list(`ink | Ink
    deep | Deep
    ash | Ash
    pale | Pale`),
  eyes: list(`keen | Keen
    round | Round
    slit | Slit
    calm | Calm
    single | Single
    hollow | Hollow
    band | Band`),
  head: list(`none | Bare
    spikes | Swept spikes
    crest | Crest
    long | Long hair
    knot | Topknot
    horns | Horns
    antlers | Antlers
    crown | Crown
    halo | Halo
    hood | Hood
    brim | Wide hat
    fins | Fins
    blaze | Blaze`),
  neck: list(`none | Nothing
    scarf | Scarf
    twin | Twin scarf
    cape | Cape
    mantle | Torn mantle
    collar | High collar
    ribbons | Ribbons`),
  shoulders: list(`none | Nothing
    plates | Plates
    single | One plate
    spines | Spines
    feathers | Feathers
    shards | Shards
    discs | Discs`),
  chest: list(`none | Nothing
    core | Core
    sigil | Emblem
    straps | Straps
    ribs | Ribs
    plate | Breastplate
    seam | Seam`),
  arms: list(`none | Bare
    wraps | Wraps
    bracers | Bracers
    gauntlets | Gauntlets
    rings | Rings
    claws | Claws`),
  legs: list(`none | Bare
    boots | Boots
    greaves | Greaves
    wraps | Wraps
    anklets | Anklets
    talons | Talons`),
  waist: list(`none | Nothing
    sash | Sash
    tails | Coat tails
    panels | Panels
    cord | Cord`),
  aura: list(`none | None
    haze | Haze
    motes | Motes
    rings | Rings
    runes | Runes
    tongues | Tongues
    orbit | Orbiting lights`),
  trail: list(`ribbon | Ribbon
    twin | Twin line
    flame | Flame
    wire | Wire
    facets | Facets
    brush | Brush
    dust | Star dust`),
  finish: list(`clean | Clean | Smooth light, few particles
    sharp | Sharp | Hard edges and sparks
    wild | Wild | Heavy, restless, more of everything`),
  sym: list(`star | Star
    eye | Eye
    flame | Flame
    wave | Wave
    moon | Moon
    peak | Peak
    leaf | Leaf
    bolt | Bolt
    key | Key
    spiral | Spiral
    crown | Crown
    blade | Blade
    hand | Hand
    gate | Gate
    knot | Knot
    seed | Seed`),
  frame: list(`none | Open
    ring | Ring
    diamond | Diamond
    shield | Shield
    hexagon | Hexagon
    double | Double ring
    sun | Sun`),
  enter: list(`streak | Out of a blur
    drop | From the ceiling
    rise | Up through the floor
    strike | By lightning
    walk | A long walk
    tumble | Over the top
    door | Through a door of light
    kneel | Already waiting
    fall | Falling slowly
    stride | Three steps and a turn`),
  win: list(`leave | Already leaving
    roar | Two blows to the chest
    sit | Sits on nothing
    leap | Leaps and points
    turn | One slow turn
    laugh | Laughs at the ceiling
    bow | A proper bow
    arms | Arms folded
    salute | Two fingers
    meditate | Floats, eyes closed`),
  cine: list(`coil | Coiled spring
    lift | Raising the ground
    hang | Hung in the air
    call | Calls it down
    still | Perfect stillness
    gather | Gathers it in
    draw | Draws a circle
    split | Opens like a door`),
  voice: list(`none | Subtitles only
    ash | Ash | Low and unhurried
    reed | Reed | Light and quick
    marble | Marble | Cool and exact
    flint | Flint | Rough and warm
    device | This device | Uses a voice installed on this device, when there is one`),
  motif: list(`rise | Ascent
    fall | Descent
    call | Call and answer
    march | March
    lull | Lullaby
    riddle | Riddle
    oath | Oath
    storm | Storm`),
  tone: list(`bell | Bell
    string | Strings
    brass | Brass
    glass | Glass
    reed | Reed
    wire | Wire`)
};
const ids = Object.fromEntries(Object.entries(PARTS).map(([k, l]) => [k, new Set(l.map(p => p.id))]));
export const partName = (k, id) => PARTS[k].find(p => p.id === id)?.name || '';
/** Attributes. Balanced fighters share out exactly the same number of points as each other. */
export const STATS = [
  { id: 'speed', name: 'Speed', note: 'Walking and dashing' }, { id: 'power', name: 'Power', note: 'Damage of every hit' }, { id: 'agility', name: 'Agility', note: 'Jump height, and a second jump from 8' },
  { id: 'stamina', name: 'Stamina', note: 'Health, guard and dashes' }, { id: 'energy', name: 'Energy', note: 'How fast bars fill, and a fourth bar from 7' }, { id: 'recovery', name: 'Recovery', note: 'Stamina comes back and specials recharge' }
];
export const BUDGET = 30;
export const LOW = 1;
export const HIGH = 9;
export const SAND_HIGH = 20;
export const spent = s => STATS.reduce((n, q) => n + (s[q.id] || 0), 0);
/** Fields of plain text: [longest, what it is for]. */
export const TEXT = { name: 16, title: 28, alias: 24, realm: 28, story: 600, persona: 60, phrase: 80, enter: 90, win: 90, ult: 60, n1: 22, n2: 22, n3: 24 };
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
/** Words stay words. Anything that could mean something to a browser is turned into the printed character that looks like it. */
export function words(v, max, fallback = '') {
  if (typeof v !== 'string' && typeof v !== 'number') return fallback;
  const t = String(v).slice(0, max * 4).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff9-\uffff]/g, ' ').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '')
    .replace(/</g, '\u2039').replace(/>/g, '\u203a').replace(/"/g, '\u201d').replace(/['`]/g, '\u2019').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, max).join('').trim() || fallback;
}
const pickOf = (k, v, d) => (typeof v === 'string' && ids[k].has(v) ? v : d ?? PARTS[k][0].id);
const num = (v, lo, hi, d, step = 1) => { const n = typeof v === 'number' && Number.isFinite(v) ? v : d; return +(Math.round(Math.max(lo, Math.min(hi, n)) / step) * step).toFixed(4) + 0; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Sixteen steps a channel is plenty for the eye and keeps the number of painted sprites small. Outlines must stay visible on black. */
export function colour(v, d) { const t = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d; let c = rgb(t).map(x => Math.round(x / 17) * 17); const lum = c[0] * .3 + c[1] * .59 + c[2] * .11; if (lum < 62) { const u = (62 - lum) / (255 - lum); c = c.map(x => Math.ceil((x + (255 - x) * u) / 17) * 17); } return hex(c); }
export const SHAPE = { height: [.92, 1.12, 1, .01, 'Height'], bulk: [.86, 1.42, 1, .02, 'Build'], head: [.84, 1.2, 1, .02, 'Head'], hands: [.8, 1.5, 1, .05, 'Hands'], stance: [-1, 1, 0, .1, 'Stance'], poise: [-1, 1, 0, .1, 'Poise'] };
/** Bring a set of attributes inside the rules for its kind, moving as little as possible. */
export function balance(raw, sandbox) {
  const s = {}; for (const { id } of STATS) s[id] = num(own(obj(raw), id), LOW, sandbox ? SAND_HIGH : HIGH, 5); if (sandbox) return s;
  for (let n = spent(s), g = 0; n !== BUDGET && g < 200; g++) { const up = n < BUDGET, c = STATS.map(q => q.id).filter(k => (up ? s[k] < HIGH : s[k] > LOW)).sort((a, b) => (up ? s[a] - s[b] : s[b] - s[a])); if (!c.length) break; s[c[0]] += up ? 1 : -1; n += up ? 1 : -1; } return s;
}
const UID = /^f[0-9a-z]{6,20}$/;
export const newUid = (r = Math.random) => 'f' + Array.from({ length: 12 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[r() * 36 | 0]).join('');
/** Turn anything at all into a complete, legal fighter. Never throws. */
export function clean(raw) {
  const o = obj(raw), L = obj(own(o, 'look')), T = obj(own(o, 'style')), P = obj(own(o, 'power')), I = obj(own(o, 'lines')), E = obj(own(o, 'emblem')), S = obj(own(o, 'shape')), sandbox = own(o, 'kind') === 'sandbox', art = (slot, d) => { const v = own(P, slot); return typeof v === 'string' && Object.prototype.hasOwnProperty.call(ARTS, v) && ARTS[v].slot === slot ? v : d; }, en = own(P, 'energy');
  const main = colour(own(L, 'main'), '#5599ff'), second = colour(own(L, 'second'), '#ffcc66'), energy = colour(own(L, 'energy'), '#aaddff'), shape = {}; for (const k in SHAPE) shape[k] = num(own(S, k), SHAPE[k][0], SHAPE[k][1], SHAPE[k][2], SHAPE[k][3]);
  const look = { main, second, energy }; for (const k of ['body', 'eyes', 'head', 'neck', 'shoulders', 'chest', 'arms', 'legs', 'waist', 'aura', 'trail']) look[k] = pickOf(k, own(L, k));
  const style = {}; for (const k of ['gait', 'temper', 'enter', 'win', 'cine', 'voice', 'motif', 'tone', 'finish']) style[k] = pickOf(k, own(T, k));
  const power = { energy: typeof en === 'string' && ENERGIES.includes(en) ? en : 'lightning', s1: art('s1', 'lance'), s2: art('s2', 'rise'), ult: art('ult', 'nova') };
  for (const [k, slot] of [['n1', 's1'], ['n2', 's2'], ['n3', 'ult']]) power[k] = words(own(P, k), TEXT[k], defaultName(power.energy, power[slot]));
  const uid = own(o, 'uid');
  return { format: FORMAT, v: VERSION, uid: typeof uid === 'string' && UID.test(uid) ? uid : 'f000000', kind: sandbox ? 'sandbox' : 'balanced', name: words(own(o, 'name'), TEXT.name, 'Nameless'), title: words(own(o, 'title'), TEXT.title), alias: words(own(o, 'alias'), TEXT.alias), realm: words(own(o, 'realm'), TEXT.realm), persona: words(own(o, 'persona'), TEXT.persona), phrase: words(own(o, 'phrase'), TEXT.phrase), story: words(own(o, 'story'), TEXT.story),
    lines: { enter: words(own(I, 'enter'), TEXT.enter), win: words(own(I, 'win'), TEXT.win), ult: words(own(I, 'ult'), TEXT.ult) }, emblem: { sym: pickOf('sym', own(E, 'sym')), frame: pickOf('frame', own(E, 'frame')) }, shape, look, style, power, stats: balance(own(o, 'stats'), sandbox) };
}
/** Read a file someone chose. Returns { ok: [fighters], note } or { error } in words a player can act on. */
export function read(text) {
  if (typeof text !== 'string' || !text.trim()) return { error: 'That file is empty.' }; if (text.length > MAX_FILE * 8) return { error: 'That file is too large to be a fighter.' };
  let d; try { d = JSON.parse(text.replace(/^\ufeff/, '')); } catch { return { error: 'That file is not a fighter file, or it is damaged.' }; }
  const rows = Array.isArray(own(obj(d), 'fighters')) ? d.fighters : [d], good = rows.slice(0, MAX_PACK).filter(r => own(obj(r), 'format') === FORMAT);
  if (!good.length) return { error: 'There is no fighter from this game in that file.' }; const newer = good.some(r => Number(own(r, 'v')) > VERSION);
  return { ok: good.map(clean), note: newer ? 'This file was made by a newer version of the game. Anything this version does not know was left out.' : rows.length > good.length ? `${rows.length - good.length} entries were not fighters and were skipped.` : '' };
}
export const pack = l => JSON.stringify(l.length === 1 ? l[0] : { format: FORMAT + 's', v: VERSION, fighters: l }, null, 2);
// ---- names, luck and ready-made starting points ----
const ADJ = { lightning: 'Bright Bare Quick Forked Restless', fire: 'Red Kindled Long Hungry Low', ice: 'Pale Blue Glass Northern Slow', shadow: 'Quiet Second Hollow Late Borrowed', cosmic: 'Far Wandering Outer Silent Ninth', crystal: 'Cut Clear Hidden Seven Broken', light: 'White Open First Morning Plain', gravity: 'Heavy Bent Deep Iron Patient', wind: 'High Loose Western Running Thin', primordial: 'Old Buried Standing Early Unnamed', ink: 'Black Wet Unwritten Careless Drawn', bloom: 'Green Late Wild Summer Returning' };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const defaultName = (en, art) => { const a = (ADJ[en] || ADJ.light).split(' '), w = ARTS[art].words, h = hash(en + art); return `${a[h % a.length]} ${w[(h >>> 4) % w.length]}`; };
const N1 = 'Ar Bel Cor Dru El Fen Gal Hes Ix Jor Kel Lor Mir Nev Or Per Quil Ras Sol Tav Um Vel Wyn Xan Yr Zeph'.split(' '), N2 = 'a en is or eth ane iko une ay ell um ix ora ian esh ow'.split(' '), T1 = 'Keeper Last Voice Second Name Child Debt Shape Edge Witness'.split(' '), T2 = 'of the Tide|of Nine Doors|of the Long Road|of Ash and Salt|of the Lower City|of the Quiet Hour|of the Unlit Lamp|of the Outer Ring|of the Seventh Stair|of Every Weather'.split('|');
const REALM = 'Meridian, the lower streets|The salt flats past Hearth|A lighthouse nobody built|The glass orchards|Somewhere under the rail yards|The long bridge|An island that moves|The Archives, third floor|A town with one season|Nowhere on the map'.split('|'), PERSONA = 'Polite until it matters|Counts everything twice|Laughs first, asks later|Keeps every promise, slowly|Cannot leave a puzzle alone|Speaks to machines as if they were cats|Collects other people\u2019s umbrellas|Has never once been early'.split('|');
/** Remarks anyone may use. The four recorded voices know all of them; anything else is shown as a subtitle. */
export const SAID = {
  enter: ['Let us see what you are made of.', 'I came a long way for this.', 'Nothing personal. I just want to win.', 'You go first. I insist.', 'I have been looking forward to you.', 'Mind the floor. It is about to move.', 'One round. Then tea.', 'Ready when you are. Ready before, actually.'],
  win: ['That was closer than it looked.', 'Again some time. I mean it.', 'You are better than you think.', 'And that is how the story goes.', 'Somebody help them up, please.', 'I will remember that one.', 'Not bad. Not enough, but not bad.', 'Well. My shoes survived.'],
  ult: ['Now!', 'This is everything I have.', 'Look up.', 'Hold on to something.', 'Last word.', 'Enough waiting.']
};
export const said = l => l && [...SAID.enter.map((t, i) => ['e' + i, t]), ...SAID.win.map((t, i) => ['w' + i, t]), ...SAID.ult.map((t, i) => ['u' + i, t])].find(([, t]) => words(t, 90) === l)?.[0];
const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; }; return hex([f(0), f(8), f(4)]); };
export { hsl };
/** A whole fighter from nothing, with colours that belong together and attributes inside the budget. */
export function chance(r = Math.random) {
  const one = a => a[r() * a.length | 0], part = k => one(PARTS[k]).id, h = r() * 360, scheme = one([30, 150, 180, 210, 330]), some = (k, p) => (r() < p ? part(k) : 'none'), en = one(ENERGIES), stats = {}; STATS.forEach(q => stats[q.id] = 2 + (r() * 7 | 0));
  const s1 = one(ARTS_OF('s1')), s2 = one(ARTS_OF('s2')), ult = one(ARTS_OF('ult'));
  return clean({ uid: newUid(r), name: one(N1) + one(N2), title: `${one(T1)} ${one(T2)}`, realm: one(REALM), persona: one(PERSONA), lines: { enter: one(SAID.enter), win: one(SAID.win), ult: one(SAID.ult) }, emblem: { sym: part('sym'), frame: part('frame') }, shape: { height: .94 + r() * .15, bulk: .9 + r() * r() * .5, head: .92 + r() * .18, hands: .9 + r() * .4, stance: r() * 1.6 - .8, poise: r() * 1.6 - .8 },
    look: { main: hsl(h, .55 + r() * .45, .55 + r() * .15), second: hsl((h + scheme) % 360, .5 + r() * .4, .6 + r() * .2), energy: hsl((h + one([0, 0, 20, scheme])) % 360, .8, .7), body: r() < .6 ? 'ink' : part('body'), eyes: part('eyes'), head: some('head', .85), neck: some('neck', .7), shoulders: some('shoulders', .5), chest: some('chest', .65), arms: some('arms', .6), legs: some('legs', .6), waist: some('waist', .4), aura: some('aura', .5), trail: part('trail') },
    style: { gait: part('gait'), temper: part('temper'), enter: part('enter'), win: part('win'), cine: part('cine'), voice: one(['ash', 'reed', 'marble', 'flint']), motif: part('motif'), tone: part('tone'), finish: part('finish') }, power: { energy: en, s1, s2, ult, n1: defaultName(en, s1), n2: defaultName(en, s2), n3: defaultName(en, ult) }, stats });
}
const st = (speed, power, agility, stamina, energy, recovery) => ({ speed, power, agility, stamina, energy, recovery });
export const PRESETS = [
  { name: 'Quillon', title: 'Margins of the Archive', realm: 'The Archives, third floor', persona: 'Corrects people. Is usually right.', phrase: 'I will put you in the footnotes.', story: 'Pell hired Quillon to copy damp books before they fell apart. The ink got on their hands and did not want to leave. Now, when Quillon is angry, sentences come out of the walls.', lines: { enter: 'One round. Then tea.', win: 'And that is how the story goes.', ult: 'Last word.' }, emblem: { sym: 'blade', frame: 'none' }, shape: { height: 1.02, bulk: .9, head: .98, hands: 1.1, stance: .3, poise: .5 }, look: { main: '#eeeeff', second: '#ff5577', energy: '#8888ff', body: 'ink', eyes: 'band', head: 'brim', neck: 'collar', shoulders: 'none', chest: 'seam', arms: 'wraps', legs: 'boots', waist: 'tails', aura: 'runes', trail: 'brush' }, style: { gait: 'frost', temper: 'wary', enter: 'walk', win: 'bow', cine: 'draw', voice: 'marble', motif: 'riddle', tone: 'reed', finish: 'wild' }, power: { energy: 'ink', s1: 'wave', s2: 'farside', ult: 'court', n1: 'Running Hand', n2: 'Turn the Page', n3: 'Unwritten Chapter' }, stats: st(5, 5, 4, 4, 6, 6) },
  { name: 'Bramble', title: 'Gardener of the Yards', realm: 'Somewhere under the rail yards', persona: 'Talks to weeds. They grow faster.', phrase: 'Everything comes back up.', story: 'Between two dead tracks there is a garden the size of a city block. Bramble planted it at night, one stolen flowerpot at a time, and has beaten nine developers and one crane.', lines: { enter: 'Mind the floor. It is about to move.', win: 'Somebody help them up, please.', ult: 'Look up.' }, emblem: { sym: 'leaf', frame: 'ring' }, shape: { height: 1.05, bulk: 1.24, head: .96, hands: 1.3, stance: -.4, poise: -.2 }, look: { main: '#77dd66', second: '#ff99cc', energy: '#ff99dd', body: 'deep', eyes: 'round', head: 'antlers', neck: 'mantle', shoulders: 'feathers', chest: 'straps', arms: 'bracers', legs: 'wraps', waist: 'cord', aura: 'motes', trail: 'ribbon' }, style: { gait: 'titan', temper: 'calm', enter: 'rise', win: 'arms', cine: 'lift', voice: 'flint', motif: 'lull', tone: 'string', finish: 'clean' }, power: { energy: 'bloom', s1: 'snare', s2: 'grasp', ult: 'break', n1: 'Patient Root', n2: 'Green Hands', n3: 'The Yard Awake' }, stats: st(3, 6, 3, 8, 4, 6) },
  { name: 'Hollis', title: 'Weight of the Bridge', realm: 'The long bridge', persona: 'Never raises a hand quickly', phrase: 'Come a little closer.', story: 'The long bridge should have fallen thirty years ago. Hollis stood underneath and asked it not to. It listened. Things have leaned towards Hollis ever since: spoons, doors, people.', lines: { enter: 'You go first. I insist.', win: 'I will remember that one.', ult: 'Hold on to something.' }, emblem: { sym: 'gate', frame: 'hexagon' }, shape: { height: 1.08, bulk: 1.12, head: .94, hands: 1.15, stance: 0, poise: .3 }, look: { main: '#8899cc', second: '#ddbb77', energy: '#9977ff', body: 'ash', eyes: 'single', head: 'crown', neck: 'none', shoulders: 'discs', chest: 'core', arms: 'gauntlets', legs: 'greaves', waist: 'panels', aura: 'rings', trail: 'twin' }, style: { gait: 'shadow', temper: 'cold', enter: 'fall', win: 'meditate', cine: 'still', voice: 'ash', motif: 'oath', tone: 'brass', finish: 'clean' }, power: { energy: 'gravity', s1: 'orb', s2: 'well', ult: 'horizon', n1: 'Slow Moon', n2: 'The Lean', n3: 'Everything Falls Here' }, stats: st(6, 4, 6, 4, 5, 5) },
  { name: 'Juniper', title: 'Post for Every Weather', realm: 'A town with one season', persona: 'Late for everything except trouble', phrase: 'Signed for!', story: 'Juniper carries letters to places that no longer have roads. The wind started helping about a year ago. It has not asked for anything yet, which Juniper finds suspicious.', lines: { enter: 'Ready when you are. Ready before, actually.', win: 'Well. My shoes survived.', ult: 'Now!' }, emblem: { sym: 'wave', frame: 'sun' }, shape: { height: .95, bulk: .9, head: 1.08, hands: 1, stance: .2, poise: -.3 }, look: { main: '#66ddcc', second: '#ffaa55', energy: '#cceeff', body: 'ink', eyes: 'round', head: 'knot', neck: 'twin', shoulders: 'none', chest: 'straps', arms: 'wraps', legs: 'boots', waist: 'none', aura: 'none', trail: 'ribbon' }, style: { gait: 'phantom', temper: 'eager', enter: 'tumble', win: 'leap', cine: 'coil', voice: 'reed', motif: 'call', tone: 'wire', finish: 'sharp' }, power: { energy: 'wind', s1: 'recall', s2: 'spiral', ult: 'blitz', n1: 'Return to Sender', n2: 'Air Mail', n3: 'Nine Deliveries' }, stats: st(8, 4, 8, 3, 4, 3) },
  { name: 'Ostrava', title: 'Second Forge', realm: 'The salt flats past Hearth', persona: 'Warm, loud, unembarrassed', phrase: 'Stand nearer the fire!', story: 'Inferno\u2019s home had many forges. Ostrava kept the second one, the one nobody sang about. It made kettles. Nobody who has tasted the tea has ever complained about the smoke.', lines: { enter: 'I have been looking forward to you.', win: 'You are better than you think.', ult: 'This is everything I have.' }, emblem: { sym: 'flame', frame: 'shield' }, shape: { height: 1.03, bulk: 1.3, head: .96, hands: 1.4, stance: -.5, poise: -.4 }, look: { main: '#ff7744', second: '#ffdd88', energy: '#ffaa44', body: 'deep', eyes: 'keen', head: 'blaze', neck: 'none', shoulders: 'plates', chest: 'plate', arms: 'gauntlets', legs: 'boots', waist: 'sash', aura: 'tongues', trail: 'flame' }, style: { gait: 'inferno', temper: 'proud', enter: 'drop', win: 'roar', cine: 'gather', voice: 'flint', motif: 'march', tone: 'brass', finish: 'wild' }, power: { energy: 'fire', s1: 'arc', s2: 'charge', ult: 'nova', n1: 'Thrown Kettle', n2: 'Open the Furnace', n3: 'Second Forge' }, stats: st(6, 5, 4, 5, 5, 5) },
  { name: 'Vesper Nine', title: 'Clock of the Outer Ring', realm: 'A lighthouse nobody built', persona: 'Precise, kind, a little lost', phrase: 'By my count, it is already over.', story: 'It kept time for travellers who stopped coming. After nine hundred years it stepped down from its tower to find out why, and discovered that it could walk, and that it liked rain.', lines: { enter: 'I came a long way for this.', win: 'That was closer than it looked.', ult: 'Enough waiting.' }, emblem: { sym: 'star', frame: 'double' }, shape: { height: 1.06, bulk: .92, head: 1.02, hands: 1.05, stance: .5, poise: .8 }, look: { main: '#99bbff', second: '#ffddaa', energy: '#cc99ff', body: 'pale', eyes: 'hollow', head: 'halo', neck: 'cape', shoulders: 'single', chest: 'sigil', arms: 'rings', legs: 'anklets', waist: 'none', aura: 'orbit', trail: 'dust' }, style: { gait: 'voltage', temper: 'calm', enter: 'door', win: 'turn', cine: 'split', voice: 'marble', motif: 'rise', tone: 'glass', finish: 'clean' }, power: { energy: 'cosmic', s1: 'orbit', s2: 'rain', ult: 'comet', n1: 'Three Moons Late', n2: 'Falling Hours', n3: 'The Last Lamp' }, stats: st(4, 6, 3, 6, 7, 4) }
].map((p, i) => clean({ ...p, uid: 'fpreset00' + i }));

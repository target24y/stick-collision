// Settings + progression. Everything is local; a blocked localStorage just means no persistence.
const KEY = 'stick-collision:v1';
export const DEFAULT_KEYS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], light: ['KeyF'], heavy: ['KeyG'], special: ['KeyH'], ult: ['KeyR'], dash: ['Space'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], light: ['KeyJ', 'Numpad1'], heavy: ['KeyK', 'Numpad2'], special: ['KeyL', 'Numpad3'], ult: ['KeyI', 'Numpad5'], dash: ['KeyO', 'Numpad0'] }
];
const fresh = () => ({
  settings: { master: .8, music: .55, sfx: .8, voice: .9, ambience: .8, subs: true, subSize: 1, auto: true, barks: true, quality: 'auto', effects: 'full', shake: true, slowmo: true, reduced: false, camera: 'full', intros: 'full', ults: 'full', hints: true, touch: 'auto', stick: true, padSize: 1, padSee: 1, buzz: true, fps: false, difficulty: 1, keys: structuredClone(DEFAULT_KEYS) },
  xp: 0, unlockAll: false, campaign: {}, story: { v: 1, ch: 0, at: null, open: 0, done: {}, seen: {}, lore: {}, art: {}, medals: {}, level: 1, fin: 0 }, bestSurvival: 0, tournaments: 0, ach: {}, skins: {}, combos: {}, met: {},
  stats: { matches: 0, wins: 0, rounds: 0, kos: 0, damage: 0, bestCombo: 0, perfects: 0, ults: 0, blocks: 0, time: 0, use: {} }
});
const merge = (base, got) => { for (const k in got) { if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && got[k] && typeof got[k] === 'object') merge(base[k], got[k]); else if (got[k] !== undefined && got[k] !== null) base[k] = got[k]; } return base; };
export const save = fresh();
export function load() { try { const raw = localStorage.getItem(KEY); if (raw) { const got = JSON.parse(raw); merge(save, got); if (got.settings && got.settings.ambience === undefined) save.settings.ambience = save.settings.sfx; } } catch { /* corrupted or blocked: keep defaults */ } }
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage unavailable */ } }
export function wipe() { const s = save.settings; Object.assign(save, fresh(), { settings: s }); store(); }
// ---- progression ----
export const LEVELS = [0, 80, 200, 360, 560, 800, 1100, 1450, 1850, 2300, 2800, 3400, 4100, 5000];
export const levelOf = xp => { let l = 1; LEVELS.forEach((v, i) => { if (xp >= v) l = i + 1; }); return l; };
export const UNLOCKS = [
  { lv: 2, type: 'char', id: 'voltage', name: 'Voltage' }, { lv: 2, type: 'arena', id: 'volcano', name: 'Volcanic Ruins' },
  { lv: 3, type: 'char', id: 'shadow', name: 'Shadow' }, { lv: 4, type: 'skin', id: 1, name: 'Alternate skins' },
  { lv: 5, type: 'char', id: 'inferno', name: 'Inferno' }, { lv: 5, type: 'arena', id: 'void', name: 'The Void' }, { lv: 8, type: 'skin', id: 2, name: 'Eclipse skins' },
  { story: 4, type: 'arena', id: 'well', name: 'The Well' }, { story: 5, type: 'arena', id: 'ysmere', name: 'Ysmere' }, { story: 7, type: 'skin', id: 3, name: 'Echo skins' }, { story: 8, type: 'arena', id: 'meridian', name: 'The Meridian' }
];
export function isOpen(type, id) { const u = UNLOCKS.find(u => u.type === type && u.id === id); return !u || save.unlockAll || (u.story ? !!save.story.done[u.story] : levelOf(save.xp) >= u.lv); }
export const lockLevel = (type, id) => UNLOCKS.find(u => u.type === type && u.id === id)?.lv;
export const ACH = {
  first: ['First Contact', 'Win a match'], perfect: ['Untouchable', 'Win a round without taking damage'], combo8: ['Chain Reaction', 'Land an 8 hit combo'], combo15: ['Full Collision', 'Land a 15 hit combo'],
  ult: ['Showstopper', 'Finish a round with an ultimate'], clutch: ['By a Thread', 'Win a round below 10% health'], expert: ['No Mercy', 'Beat an Expert CPU'], all: ['Full Roster', 'Win with all six fighters'],
  campaign: ['The Last Bell', 'Clear the campaign'], survive5: ['Still Standing', 'Beat 5 rivals in Survival'], cup: ['Champion', 'Win a tournament'], wins25: ['Veteran', 'Win 25 matches'],
  story1: ['Listening', 'Finish the first chapter of the story'], storyend: ['Hello, Down There', 'Finish the story'], medals: ['In Tune', 'Meet every optional challenge in the story']
};
export function award(id, out) { if (!save.ach[id]) { save.ach[id] = Date.now(); out?.push(id); } }
/** What a locked thing says about itself. */
export const lockText = (type, id) => { const u = UNLOCKS.find(u => u.type === type && u.id === id); return u?.story ? `Story ch. ${u.story}` : `Level ${u?.lv}`; };

// Match sequences: quick fight, versus, training, campaign ladder, survival and tournament.
import { ROSTER, CHARS } from './game/characters.js';
import { ARENA_IDS } from './render/arenas.js';
import { shelf, fought } from './core/fighters.js';
import { PRESETS } from './game/format.js';
import { entrant } from './game/forge.js';
import { Brain } from './game/ai.js';
import { edgeFor, GUEST, UNFAIR } from './game/edge.js';
import { mindFor } from './game/apex.js';
import { save, isOpen, award, levelOf, UNLOCKS } from './core/save.js';
const pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Why somebody may not take part here, or nothing if they may. The six are always welcome, and the Campaign is theirs alone. */
export const barred = (mode, p) => ROSTER.includes(p.id) ? '' : mode === 'campaign' ? 'The Campaign and the Story belong to the six they were written for.' : (p.spec || CHARS[p.id])?.kind === 'sandbox' && (mode === 'survival' || mode === 'cup') ? 'Sandbox fighters have no limits, so they stay out of Survival and Tournament. Balanced ones may enter.' : '';
/** A fight in which somebody plays without limits is for fun: it earns nothing and is not written down. */
export const casual = s => [s.p1, s.p2].some(p => p && (p.spec || CHARS[p.id])?.kind === 'sandbox');
export const MODES = {
  quick: ['Quick Fight', 'One match against the CPU. Pick the rival, the arena and how hard they hit back.'], versus: ['Versus', 'Two players, one keyboard or two gamepads. The whole roster is open.'], training: ['Training', 'Unlimited energy and a rival who recovers. The whole roster is open.'],
  campaign: ['Campaign', 'Six rivals between you and the bell beneath the temple. Behind the bell, a seventh.'], survival: ['Survival', 'One health bar. Rivals keep coming, and each one is sharper.'], cup: ['Tournament', 'Eight fighters, three rounds, one name left on the bracket.']
};
const LINES = {
  phantom: ['You are loud. I heard you two streets ago.', 'Blink, and it is already round two.'], titan: ['The mountain does not step aside.', 'Good. Someone who stands still long enough.'], shadow: ['I have watched you win. I know where you look.', 'The bell called me before it called you.'],
  voltage: ['Ready? No? Too bad!', 'I have been charging since breakfast.'], frost: ['Come closer. The floor is already mine.', 'Patience is only cold that has learned to wait.'], inferno: ['Everybody backs up. Everybody burns.', 'Do not blink. I want you to see it coming.']
};
/** What he says before the last fight, and before every attempt after it. */
const SEVENTH = ['Six of them, one after another. I counted. Take your time. I did.', 'Again? Good. For a moment you nearly did something new.', 'I know what you are about to press. Press it anyway.', 'You are not losing. You are finding out how far away it is.'];
/** The honest warning on the Campaign page. */
export const FAIR = ['A gentle climb, until the seventh.', 'Six fair fights. The seventh is not one.', 'Unfair on purpose. They hit harder and see sooner. The seventh is not supposed to lose.', 'As unfair as it gets. The seventh sees every button you press, and lets one land when he feels like it.'];
const BEATEN = 'He looks at the place where you hit him, for quite a long time. Then he closes the gap in the ring, and the name in it is yours.';
const INTRO = 'Once in a generation the bell beneath the Last Temple rings by itself. Whoever is standing when it stops may ask the Void one question.';
const OUTRO = { phantom: 'Phantom asks what is faster than light. The Void answers: the dark was here first.', titan: 'Titan asks for something heavy enough. The Void hands over its own silence.', shadow: 'Shadow asks nothing. The Void, for once, is curious.', voltage: 'Voltage asks how loud the end will be. The Void laughs, and every lamp in Neon City flickers.', frost: 'Frost asks for one more winter. By morning there is snow on the volcano.', inferno: 'Inferno asks who is next. The Void opens the door wider.' };
export class Session {
  constructor(mode) { this.mode = mode; this.p1 = null; this.p2 = null; this.arena = 'temple'; this.level = save.settings.difficulty; this.n = 0; this.hp = 1; this.solo = mode !== 'versus'; this.free = mode === 'versus' || mode === 'training'; this.count = 0; this.tries = 0; }
  get ladder() { return ['campaign', 'survival', 'cup'].includes(this.mode); }
  /** at: start the Campaign further along (6 = straight to TARGET). */
  begin(at = 0) {
    this.n = at;
    const me = this.p1.id, rest = shuffle(ROSTER.filter(r => r !== me));
    if (this.mode === 'campaign') this.rivals = [...rest.map(id => ({ id, skin: 0 })), { id: me, skin: this.p1.skin === 2 ? 1 : 2, name: 'Echo', title: 'What the bell remembers' }, { id: 'target', skin: 0 }];
    if (this.mode === 'cup') { const guests = shuffle([...(CHARS.target && me !== 'target' ? [{ id: 'target', skin: 0 }] : []), ...shuffle([...shelf.list.map(q => q.spec), ...PRESETS].filter(d => d.kind === 'balanced' && d.uid !== this.p1.spec?.uid)).slice(0, 2).map(d => entrant(d))]); this.seed = shuffle([{ ...this.p1, me: 1 }, ...rest.map(id => ({ id, skin: 0 })), ...guests.slice(0, 7 - rest.length)]); this.rounds = [this.seed]; }
    this.setup();
  }
  setup() {
    if (this.mode === 'campaign') { this.p2 = this.rivals[this.n]; const last = this.seventh; this.arena = ['temple', 'neon', 'volcano', 'neon', 'temple', 'void', 'chamber'][this.n]; this.music = last ? CHARS.target.music : undefined; this.amb = last ? 'void' : undefined; this.fightLevel = Math.min(3, Math.max(0, this.level + (this.n > 4 ? 1 : this.n < 2 && this.level < UNFAIR ? -1 : 0))); }
    if (this.mode === 'survival') { const prev = this.p2?.id; this.p2 = this.n === 6 && CHARS.target && this.p1.id !== 'target' ? { id: 'target', skin: 0 } : { id: pick(ROSTER.filter(r => r !== prev)), skin: this.n % 3 }; this.arena = ARENA_IDS[Math.floor(this.n / 2) % 4]; this.fightLevel = Math.min(3, Math.floor(this.n / 2)); }
    if (this.mode === 'cup') { const r = this.rounds.at(-1), i = r.findIndex(p => p.me); this.p2 = r[i ^ 1]; this.arena = ['neon', 'volcano', 'temple'][this.n]; this.fightLevel = Math.min(3, this.level + (this.n === 2 ? 1 : 0)); }
    if (!this.ladder) this.fightLevel = this.level;
    if (this.p2.id === this.p1.id && this.p2.skin === this.p1.skin) this.p2 = { ...this.p2, skin: this.p1.skin === 1 ? 0 : 1 };
  }
  /** The last fight of the Campaign. */
  get seventh() { return this.mode === 'campaign' && this.n === 6; }
  /** Whoever thinks for the rival. */
  mind() { return this.mode === 'campaign' ? mindFor(this.n, this.level) : new Brain(this.fightLevel); }
  config() {
    const edge = this.mode === 'campaign' && edgeFor(this.n, this.level);
    const label = { campaign: `Fight ${this.n + 1} of 7`, survival: `Rival ${this.n + 1}`, cup: ['Quarter-final', 'Semi-final', 'Final'][this.n] }[this.mode] || '';
    return { p1: { ...this.p1, ...(this.seventh ? { edge: GUEST[this.level] } : {}) }, p2: { ...this.p2, ...(this.mode === 'versus' ? {} : { ai: this.fightLevel }), ...(edge ? { edge } : {}) }, mode: this.mode, rounds: this.mode === 'survival' || this.mode === 'training' ? 1 : 2, time: this.seventh ? 120 : 90, label, ...this.show(), hp1: this.mode === 'survival' && this.hp < 1 ? this.hp : 0 };
  }
  /** How much ceremony this fight gets: the full entrance once, then a quick one, always within the player's settings. */
  show() { const S = save.settings, again = this.count > 1 && this.mode !== 'campaign' && this.mode !== 'cup' || this.tries > 0; return { intro: this.mode === 'training' || S.intros === 'off' ? 'off' : S.intros === 'short' || again || S.reduced ? 'short' : 'full', cine: S.ults === 'short' || S.reduced ? 'short' : 'full' }; }
  story() { const c = CHARS[this.p2.id]; return { n: this.n, head: this.p2.name || c.name, id: this.p2.id, skin: this.p2.skin, text: this.seventh ? `\u201C${SEVENTH[this.tries % SEVENTH.length]}\u201D` : this.p2.name === 'Echo' ? 'The bell stops. Across the ring stands the fighter you were when you walked in.' : `\u201C${LINES[this.p2.id][this.n % 2]}\u201D`, intro: this.n === 0 ? INTRO : '' }; }
  get outro() { return this.n > 6 ? BEATEN : OUTRO[this.p1.id]; }
  /** True on the way out of the sixth fight: the bell has stopped and the Campaign counts as finished. He is what comes after. */
  get rang() { return this.mode === 'campaign' && this.n === 6 && !this.tries; }
  /** After a ladder fight: 'next', 'clear' or 'over'. */
  advance(won, m) {
    if (this.mode === 'survival') { if (!won) return 'over'; const f = m.f[0]; this.hp = Math.min(1, f.hp / f.maxHp + .3); this.n++; this.setup(); return 'next'; }
    if (!won) { this.tries++; return 'over'; } this.tries = 0;
    if (this.mode === 'cup') { const r = this.rounds.at(-1), nx = []; for (let i = 0; i < r.length; i += 2) nx.push(r[i].me || r[i + 1].me ? r.find(p => p.me) : r[i + Math.round(Math.random())]); this.rounds.push(nx); if (nx.length === 1) return 'clear'; }
    this.n++; if (this.mode === 'campaign' && this.n >= this.rivals.length) return 'clear'; this.setup(); return 'next';
  }
}
/** Record a finished match and return what it earned. */
export function settle(s, m, won, outcome) {
  const out = { xp: 0, ach: [], unlocks: [], from: save.xp }; if (s.mode === 'training') return out; for (const [i, p] of [s.p1, s.p2].entries()) if (p.spec) fought(p.spec.uid, m.winner?.side === i); if (casual(s)) { out.casual = 1; return out; }
  for (const [i, p] of [s.p1, s.p2].entries()) if (p.id === 'target') { save.met.target = 1; if (m.winner?.side === i && (!i || s.mode === 'versus')) save.met.wore = 1; if (m.winner && m.winner.side !== i && (i || s.mode === 'versus')) save.met.beat = 1; }
  const st = save.stats, a = m.stats[0], lv0 = levelOf(save.xp); st.matches++; st.rounds += m.round; st.damage += a.dmg; st.bestCombo = Math.max(st.bestCombo, a.combo); st.perfects += a.perfect; st.ults += a.ults; st.blocks += a.blocks; st.kos += m.f[0].wins; st.time += m.frames / 60; if (!s.p1.spec) st.use[s.p1.id] = (st.use[s.p1.id] || 0) + 1;
  if (s.mode === 'versus') out.xp = 25; else if (won) { st.wins++; if (!s.p1.spec) save.wonWith = { ...save.wonWith, [s.p1.id]: 1 }; out.xp = 55 + 20 * (s.fightLevel || 0) + 10 * a.perfect; award('first', out.ach); if (s.fightLevel === 3) award('expert', out.ach); if (ROSTER.every(r => save.wonWith?.[r])) award('all', out.ach); if (st.wins >= 25) award('wins25', out.ach); } else out.xp = 20;
  if (s.mode !== 'versus') { if (a.perfect) award('perfect', out.ach); if (a.combo >= 8) award('combo8', out.ach); if (a.combo >= 15) award('combo15', out.ach); if (a.ultKo) award('ult', out.ach); if (a.clutch) award('clutch', out.ach); }
  if (won && s.rang) { out.xp += 150; save.campaign[s.p1.id] = 1; award('campaign', out.ach); }
  if (outcome === 'clear') { out.xp += 150; if (s.mode === 'cup') { save.tournaments++; award('cup', out.ach); } }
  if (s.mode === 'survival') { save.bestSurvival = Math.max(save.bestSurvival, s.n); if (s.n >= 5) award('survive5', out.ach); }
  save.xp += out.xp; const lv1 = levelOf(save.xp); out.unlocks = UNLOCKS.filter(u => u.lv > lv0 && u.lv <= lv1).map(u => u.name); return out;
}

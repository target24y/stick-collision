// App shell: fixed-step loop, scene switching, quality governor.
import { Match } from './game/match.js';
import { Fighter } from './game/fighter.js';
import { Brain } from './game/ai.js';
import { ROSTER, CHARS } from './game/characters.js';
import { Renderer, TIERS } from './render/renderer.js';
import { ARENA_IDS, ARENAS } from './render/arenas.js';
import './render/realms.js';
import './render/cast.js';
import './render/chamber.js';
import './render/target.js';
import * as forge from './game/forge.js';
import * as format from './game/format.js';
import * as fighters from './core/fighters.js';
import * as plates from './render/plates.js';
import { dress } from './render/rig.js';
import { stage as perform, ENTER, WIN } from './game/scenes.js';
import { Recorder, Player } from './core/replay.js';
import { save, load, store } from './core/save.js';
import { input, intent, poll, clearInput } from './core/input.js';
import { themeOf, music, ambience, hush, play, muffle, gag } from './core/audio.js';
import * as audio from './core/audio.js';
import { settle } from './modes.js';
import { Coach, SPEEDS } from './training.js';
import * as story from './story/check.js';
import * as UI from './ui/ui.js';
import * as STORY from './ui/story.js';
import './ui/workshop.js';
import * as pad from './ui/touch.js';
import { bindBack } from './ui/back.js';
import { showcase } from './ui/showcase.js';
import { Lab } from './ui/lab.js';
import { Session } from './modes.js';
import { Chatter } from './story/chatter.js';
import { freeze, thaw, remark, openPack, hushNow, talk, plain as esc } from './story/speech.js';
load();
const STEP = 1 / 60, S = save.settings, $ = id => document.getElementById(id), stage = $('stage'), r = new Renderer($('cv')), coarse = matchMedia('(pointer: coarse)').matches;
const app = { r, scene: 'demo', m: null, s: null, brains: [], show: [], paused: false, frames: [] };
const rnd = a => a[Math.floor(Math.random() * a.length)];
app.attract = () => { hushNow(); app.act = app.tale = null; r.extra = null; app.paused = false; app.view = null; app.rp = null; r.coach = null; r.free = r.hud.low = false; input.playing = false; document.body.classList.remove('fighting'); if (app.scene === 'demo' && app.m) return; demo(); music('title'); ambience(null); };
/** Clear the table without starting anything else on it. */
app.still = () => { hushNow(); muffle(false); ambience(null); app.act = app.tale = app.m = app.s = app.view = app.rp = null; app.scene = 'show'; app.show = []; r.extra = r.coach = null; r.free = r.hud.low = r.demo = false; app.film = app.paused = false; input.playing = false; document.body.classList.remove('fighting', 'film'); };
/** The Testing Chamber: training in the Seventh Room, one key away from wherever you came from. */
app.lab = (p, back, label) => { const s = new Session('training'), old = app.labs || {}; s.p1 = p; s.p2 = { id: p.id === 'titan' ? 'phantom' : 'titan', skin: 2 }; s.arena = 'chamber'; s.amb = null; s.dummy = old.dummy || 0; s.level = old.level ?? 1; s.music = p.spec ? themeOf(p.spec.style.motif, p.spec.style.tone) : CHARS[p.id].music || 'select'; s.lab = new Lab(() => { app.labs = { dummy: s.dummy, level: s.level }; app.still(); back(); }, label); app.fight(s); const m = app.m; m.setPhase('fight'); m.events.length = 0; s.coach.place(m); m.f[0].energy = m.f[0].eMax; r.cam.reset(1.2, 0); };
function demo() { const a = rnd(ROSTER), b = rnd(ROSTER.filter(x => x !== a)); app.scene = 'demo'; app.s = null; app.m = new Match({ p1: { id: a }, p2: { id: b }, rounds: 9, intro: 'off' }); app.m.setPhase('fight'); app.m.events.length = 0; app.m.f.forEach(f => f.energy = 200); app.brains = [new Brain(2), new Brain(2)]; r.demo = true; r.start(app.m, app.arenaPick || (app.arenaPick = 'temple')); app.arenaPick = ARENA_IDS[(ARENA_IDS.indexOf(app.arenaPick) + 1) % 4]; r.cam.z = 1.1; }
// frames of each entrance to skip on the select screen, where nobody wants to wait for the empty part
const LATE = { phantom: 19, titan: 9, shadow: 5, voltage: 5, frost: 24, inferno: 4, target: 16, unbound: 16 };
app.preview = (list, arena, cheer, grand) => { app.scene = 'show'; app.act = null; app.paused = false; input.playing = false; document.body.classList.remove('fighting'); if (arena || !r.arena) r.setArena(arena || 'temple'); app.show = list.map((p, i) => { if (!p) return null; const old = app.show?.[i]; if (old && old.id === p.id && old.skin === p.skin && !cheer) return old; const f = new Fighter(p.id, i, p.skin); f.stand(0, i ? -1 : 1); dress(f); f.cheer = cheer ? 1 : 0; if (cheer) perform(f, WIN[p.id]); else if (grand && !S.reduced) { r.fx.clear(); perform(f, ENTER[p.id], LATE[p.id]); f.snap(ENTER[p.id].keys[0][1]); } return f; }); };
app.showcase = showcase;
app.cheer = side => { const f = app.show[side]; if (f) { f.stand(0, side ? -1 : 1); f.cheer = 90; perform(f, WIN[f.id]); } };
app.scenery = id => { app.scene = 'show'; app.show = []; if (r.arena?.A.id !== id) r.swap = S.reduced ? 0 : 1; r.setArena(id); };
app.fight = s => {
  pads(s.duel ? 'duel' : '');
  s.count++; s.setup(); app.view = null; app.rp = null; r.free = r.hud.low = false; muffle(false); if (s.mode === 'training') { const k = CHARS[s.p1.id].uid || s.p1.id; save.combos[k] ??= {}; if (!s.coach || s.coach.id !== s.p1.id) s.coach = new Coach(s.p1.id, save.combos[k]); s.coach.demo = null; s.coach.history.length = 0; } r.coach = s.coach || null; UI.clear(); input.solo = s.solo; clearInput(); app.s = s; app.m = new Match(s.config()); app.rec = s.mode === 'training' || s.duel ? null : new Recorder(app.m); app.chat = s.duel || s.mode === 'training' ? null : new Chatter(app.m); app.scene = 'fight'; app.paused = false; app.ended = false; r.demo = false; r.start(app.m, s.arena); input.playing = true; document.body.classList.add('fighting'); music(s.music || s.arena); ambience(s.lab ? null : s.amb || s.arena); s.lab?.clear(); r.extra = s.duel ? (g, m) => STORY.gauge(r, g, m, s) : s.lab ? (g, m) => s.lab.draw(g, r, m) : null; app.brains = [null, s.mode === 'versus' ? null : s.mind?.() || new Brain(s.fightLevel)]; app.acc = 0; app.last = performance.now(); app.warm = 40;
};
// ---- the story: scenes and passages that are not fights ----
/** Put a scene (or, with play, something the player steers) on the canvas. */
/** Touch screens only get the buttons this part uses. */
const pads = k => { document.body.dataset.play = k || ''; const b = document.querySelector('#touch [data-t=light] span'); if (b) b.textContent = k === 'walk' ? 'Look' : k === 'tune' ? 'Note' : 'Light'; };
app.tell = (tale, act, play) => { const d = act.def; pads(!play || !d ? '' : d.items ? 'walk' : d.notes ? 'tune' : d.dist || !d.still ? 'gale' : 'hold'); app.tale = tale; app.act = act; app.scene = 'story'; app.m = app.s = null; app.paused = false; app.ended = false; r.demo = true; r.coach = r.extra = null; app.film = false; document.body.classList.remove('film'); clearInput(); input.solo = true; input.playing = !!play; document.body.classList.toggle('fighting', !!play); app.acc = 0; app.warm = 40; if (play) UI.clear(); else STORY.scene(tale, act); };
app.duel = (s, html) => { const work = async () => { UI.clear(); music(null); await rehearse(s.p1.id, s.p2.id, s.arena); app.act = null; app.fight(s); app.paused = true; r.draw(app.m, 1); setTimeout(() => { if (app.scene === 'fight' && !app.ended && !UI.ui.cur) app.paused = false; app.last = performance.now(); }, 120); }; if (!app.busy) return app.curtain(html, work); veil.querySelector('div').innerHTML = html; return work(); };
/** Leave the story, wherever it is. */
app.quit = () => { hushNow(); muffle(false); app.act = app.tale = app.m = app.s = null; app.scene = 'show'; app.show = []; r.extra = null; input.playing = false; document.body.classList.remove('fighting', 'film'); app.film = false; app.paused = false; };
app.resume = () => { muffle(false); thaw(); app.view = null; if (app.scene === 'story') { clearInput(); app.paused = false; app.warm = 20; if (app.act?.press && !app.act.def) { input.playing = false; STORY.scene(app.tale, app.act); return; } UI.clear(); input.playing = true; document.body.classList.add('fighting'); return; } UI.clear(); clearInput(); app.paused = false; input.playing = true; document.body.classList.add('fighting'); app.warm = 20; };
app.pause = () => { if (app.scene === 'story' && app.act?.live && app.tale && !app.paused && !app.busy) { app.paused = true; input.playing = false; freeze(); muffle(true); document.body.classList.remove('fighting'); STORY.pause(app.tale); return; } if (app.scene !== 'fight' || app.paused || app.ended) return; app.paused = true; if (app.s.duel) { freeze(); input.playing = false; muffle(true); document.body.classList.remove('fighting'); STORY.pause(app.s.tale, app.s); return; } freeze(); input.playing = false; muffle(true); document.body.classList.remove('fighting'); UI.pause(app.s); };
// ---- the curtain: a slash across the screen that hides loading. While it is down, the coming fight is rehearsed.
const veil = $('veil'), rest = ms => new Promise(ok => setTimeout(ok, S.reduced ? Math.min(ms, 40) : ms)), tick = () => new Promise(requestAnimationFrame), ready = new Set();
app.curtain = async (html, work) => {
  if (app.busy) return; app.busy = true; veil.innerHTML = `<i></i><div>${html}</div>`; veil.className = 'in'; play('slash'); await rest(300); const t = performance.now(), mine = {}; app.token = mine;
  try { await work(); } finally { await rest(Math.max(0, 420 - (performance.now() - t))); veil.className = 'out'; app.busy = false; setTimeout(() => { if (!app.busy) veil.className = ''; }, 420); }
};
/** Draw a throwaway fight that uses every effect once. Browsers compile a drawing program the first time it is needed,
 *  which used to freeze the game for up to a third of a second in the middle of the action. */
async function rehearse(...of) { gag(true); try { await run(...of); } finally { gag(false); r.demo = false; } }
async function run(a, b, arena, budget = 3600) {
  const need = [a, b].map(id => !ready.has(id)); if (!need[0] && !need[1] && ready.has(arena)) return; // each fighter and arena is only ever rehearsed once
  const t0 = performance.now(), m = new Match({ p1: { id: a, skin: 0 }, p2: { id: b, skin: 1 }, intro: 'full', rounds: 1, seed: 7 }), was = app.scene; app.scene = 'load'; r.demo = false; r.start(m, arena); await tick();
  const go = i => { m.step(i, {}); r.step(m); }, swap = () => { const [p, q] = m.f; p.hp = q.hp = 100; p.energy = q.energy = 300; p.place(-120, 0); q.place(120, 0); }, plan = [[{ ult: true }, {}, 210], [{}, { ult: true }, 210], [{ special: true }, {}, 34], [{ down: true, special: true }, {}, 56], [{}, { special: true }, 34], [{}, { down: true, special: true }, 56], [{ heavy: true }, {}, 24], [{}, { heavy: true }, 24], [{ light: true }, {}, 16], [{}, { light: true }, 16]].filter(([x, y]) => need[0] && Object.keys(x).length || need[1] && Object.keys(y).length);
  let n = 0; const seen = []; for (let i = 0; i < 400 && m.phase !== 'fight'; i++) { go({}); if (i % 6 === 0 || m.phase === 'ready' && m.pt < 20 && i % 2) { r.draw(m, 1); if (i % 12 === 0) await tick(); if (app.scene !== 'load') return; } } for (const [x, y, len] of plan) { for (let i = 0; i < 150 && !m.f.every(f => f.state === 'free' && f.grounded && !f.mv); i++) go({}); swap(); for (let i = 0; i < 8; i++) go({}); m.step(x, y); r.step(m); if (m.cine || m.f.some(f => f.mvKey === 'ult')) seen.push((m.f.find(f => f.mvKey === 'ult') || m.cine.who).id); for (let i = 0; i < len; i++) { go({}); const gap = len < 60 ? 3 : 11; if (++n % gap === 0) { r.draw(m, 1); if (n % (gap * 2) === 0) await tick(); if (app.scene !== 'load' || performance.now() - t0 > budget) break; } } if (app.scene !== 'load') return; if (performance.now() - t0 > budget) break; for (const [i, k] of [x, y].entries()) if (k.ult) ready.add([a, b][i]); }
  if (!ready.has(arena)) { const t = r.t; for (let i = 0; i < 14; i++) { r.t += 151; r.draw(m, 1); if (i % 2) await tick(); } r.t = t; if (app.scene !== 'load') return; } // things that only happen now and then: eruptions, flyovers, the opening sky
  if (m.phase === 'fight') { m.cine = null; m.f[1].hp = 0; m.finish(m.f[0], m.f[1], 'ko'); for (let i = 0; i < 260 && m.phase !== 'done'; i++) { go({}); if (i % 12 === 0) { r.draw(m, 1); if (i % 24 === 0) await tick(); if (app.scene !== 'load') return; if (performance.now() - t0 > budget + 500) break; } } }
  r.demo = false; r.hud.say('FIGHT!', 'ready', '#ff3d5e', 34, 128); r.burst(m.f[0], 0, -90, m.f[1].color); r.flash = .4; for (let i = 0; i < 3; i++) { r.draw(m, 1); await tick(); } r.impact = null; r.draw(m, 1); for (let i = 0, ok = 0; i < 40 && ok < 3; i++) { const t = performance.now(); await tick(); ok = performance.now() - t < 26 ? ok + 1 : 0; } if (app.scene === 'load') app.scene = was; ready.add(arena); app.load = { ms: Math.round(performance.now() - t0), phase: m.phase, pt: m.pt, drawn: n, seen };
}
const TIPS = ['Tap light to keep a string going, heavy to branch out of it.', 'Dash backwards at the right moment and nothing can touch you.', 'Two bars of energy break you out of any combo.', 'Guard and heavy launches. Jump after them.', 'An empty stamina bar means a broken guard.', 'Three hits in, the ultimate button becomes a finisher.', 'Walls bounce. Use them.', 'Every match can be watched again from its results.'];
const card = (a, b, place, line) => `<h2 class="d"><span style="color:${a.color}">${a.name}</span><b>vs</b><span style="color:${b.color}">${b.name}</span></h2><p class="d">${place}</p><small>${line}</small>`;
const who = p => ({ name: esc(p.name || CHARS[forge.meet(p).id].name), color: CHARS[p.id].skins[p.skin || 0][0] });
app.enter = s => app.curtain(card(who(s.p1), who(s.p2), ARENAS[s.arena].name, rnd(TIPS)), async () => { UI.clear(); music(null); const own = [s.p1, s.p2]; await Promise.all([rehearse(s.p1.id, s.p2.id, s.arena), openPack('core'), own.some(p => p.spec) && openPack('workshop'), own.some(p => CHARS[p.id].says === 'target') && openPack('target')]); app.fight(s); app.paused = true; r.draw(app.m, 1); setTimeout(() => { if (app.scene === 'fight' && !app.ended && !UI.ui.cur) app.paused = false; app.last = performance.now(); }, 120); });
// ---- replays ----
app.watch = (rec, back, part) => app.curtain(card(who(rec.cfg.p1), who(rec.cfg.p2), part === undefined ? 'Replay' : 'Highlights', ARENAS[rec.arena].name), async () => { UI.clear(); music(null); await rehearse(rec.cfg.p1.id, rec.cfg.p2.id, rec.arena); const list = part === undefined ? null : part < 0 ? rec.moments : [rec.moments[part]]; app.rp = { rec, back, pl: new Player(rec), speed: 1, on: true, list, n: 0, spec: S.camera === 'full' && !S.reduced }; app.scene = 'replay'; app.paused = false; app.s = null; r.demo = false; r.coach = null; r.free = app.rp.spec; r.hud.low = true; app.jump(list ? list[0].from : 0); music(rec.music || rec.arena); ambience(rec.arena); UI.player(app); });
app.jump = t => { const p = app.rp; p.pl.seek(Math.max(0, Math.min(p.rec.frames, t))); app.m = p.pl.m; app.m.events.length = 0; r.hud.msgs = []; r.start(app.m, p.rec.arena); r.cam.reset(1.15, (app.m.f[0].x + app.m.f[1].x) / 2); p.t = p.pl.at; if (p.list) { const q = p.list[p.n]; r.hud.say(q.text.toUpperCase(), '', '#ffffff', 80, 46, 196); } };
function reel() { const p = app.rp; if (!p.on) return; if (p.pl.done) { p.on = false; return; } p.pl.step(); r.step(app.m); p.t = p.pl.at; const q = p.list?.[p.n]; if (q && p.t >= Math.min(q.to, p.rec.frames - 1)) { if (++p.n < p.list.length) app.jump(p.list[p.n].from); else { p.n = p.list.length - 1; p.on = false; } } }
app.apply = q => { if (q) { delete S.autoTier; app.frames.length = 0; } r.setTier(S.quality === 'auto' ? S.autoTier ?? 1 : S.quality); document.body.classList.toggle('calm', S.reduced); document.body.classList.toggle('touching', S.touch === 'on' || (S.touch === 'auto' && (coarse || app.touched === true))); pad.apply(); $('fps').textContent = ''; };
app.fullscreen = v => { app.windowed = !v; try { const p = v ? document.documentElement.requestFullscreen?.() : document.exitFullscreen?.(); p?.catch?.(() => {}); if (v) screen.orientation?.lock?.('landscape').catch(() => {}); } catch { /* not supported here */ } };
function dummy(m) { const o = {}, d = app.s.dummy; if (d === 1) o.down = true; if (d === 2 && m.frames % 70 === 0) o.up = true; return o; }
function step() {
  if (app.scene === 'booth') { app.booth.step(); return; }
  if (app.scene === 'story') { app.act?.step(); return; }
  if (app.scene === 'show') { r.showStep(app.show); return; } if (app.scene === 'replay') { reel(); return; }
  const m = app.m, none = {}, [a, b] = app.brains; const human = i => intent(i);
  const C = app.scene === 'fight' ? app.s?.coach : null, i0 = a ? a.think(m.f[0], m) : C ? C.input(m, human(0)) : human(0), i1 = C?.demo ? none : C && app.s.dummy !== 3 ? dummy(m) : b ? b.think(m.f[1], m) : human(1); if (app.scene === 'fight') app.rec?.add(i0, i1); const D = app.scene === 'fight' && app.s.duel ? app.s : null; D?.before(m); m.step(i0 || none, i1 || none); D?.watch(m); if (app.scene === 'fight') app.s.lab?.watch(m); if (app.scene === 'fight') app.chat?.step(); if (app.scene === 'fight') app.rec?.watch(m); if (C?.after(m, i0)) { r.fx.star(m.f[0].x, m.f[0].y - 110, 300, m.f[0].color, '#ffffff', 12); play('unlock'); store(); }
  const film = app.scene === 'fight' && (m.phase === 'intro' || m.phase === 'win' || !!m.cine); if (film !== app.film) { app.film = film; document.body.classList.toggle('film', film); }
  if (app.scene === 'demo' && m.phase === 'done') { demo(); return; } r.step(m);
  if (app.scene === 'fight' && m.phase === 'done' && !app.ended) { app.ended = true; input.playing = false; document.body.classList.remove('fighting'); if (app.s.duel) { r.extra = null; app.s.finished(app.s.result(m)); return; } const won = m.winner === m.f[0], s = app.s, outcome = s.ladder ? s.advance(won, m) : null, earn = settle(s, m, won, outcome); store(); app.tape = app.rec ? app.rec.end({ id: Date.now().toString(36), at: Date.now(), arena: s.arena, ...(s.music ? { music: s.music } : {}), winner: m.winner?.side ?? -1, score: [m.f[0].wins, m.f[1].wins] }) : null; music('after'); ambience(null); app.scene = 'show'; UI.results(s, m, won, earn, outcome); }
}
// Render every display frame; simulate at exactly 60 Hz. On a 60 Hz screen each frame is locked to one step,
// which removes both judder and the usual frame of interpolation latency.
app.acc = 0; app.last = performance.now(); app.warm = 60;
function frame(now) {
  requestAnimationFrame(frame); if (app.scene === 'load') { app.last = now; return; } let dt = (now - app.last) / 1000; app.last = now; if (dt > .25 || dt < 0) dt = STEP; const raw = dt; poll(); if (app.scene === 'fight' && app.frames.length % 3 === 0) pad.show(app.m);
  if (app.scene === 'replay') UI.playing(app.rp); const locked = Math.abs(dt - STEP) < .0032; if (locked) dt = STEP; const slow = app.scene !== 'show' && app.scene !== 'story' && app.m && S.slowmo && !S.reduced ? app.m.slow : 1, pace = app.scene === 'fight' && app.s?.coach ? SPEEDS[app.s?.coach.speed] : app.scene === 'replay' ? app.rp.speed : 1; let alpha = 1, t0 = performance.now();
  if (!app.paused) { if (locked && slow * pace === 1 && app.acc < STEP * .5) { app.acc = 0; step(); } else { app.acc += Math.min(dt, .067) * slow * pace; while (app.acc >= STEP) { app.acc -= STEP; step(); } alpha = app.acc / STEP; } }
  if (app.view) { if (!app.view.cv.isConnected) app.view = null; else { app.vacc = Math.min(3, (app.vacc || 0) + dt * 60); while (app.vacc >= .98) { app.vacc -= 1; app.view.step(); } app.view.draw(); } }
  if (app.scene === 'story') app.act?.draw(alpha); else if (app.scene === 'show') r.showcase(app.show, alpha); else if (app.m) r.draw(app.m, alpha); govern(raw, performance.now() - t0);
}
function govern(dt, cost) {
  if (document.hidden) return; if (app.warm > 0) { app.warm--; return; } const F = app.frames; F.push(dt); app.cost = (app.cost || cost) * .95 + cost * .05; if (F.length < 90) return; const s = [...F].sort((a, b) => a - b), avg = F.reduce((a, b) => a + b) / F.length, late = F.filter(v => v > Math.max(.02, s[20] * 1.5)).length; F.length = 0;
  if (S.fps) $('fps').textContent = `${Math.round(1 / avg)} fps, ${app.cost.toFixed(1)} ms, ${TIERS[r.tier].name}`; if (S.quality === 'auto' && !app.paused && app.scene !== 'show' && r.tier > 0 && (avg > .0185 || late > 5)) { app.slowRuns = (app.slowRuns || 0) + 1; if (app.slowRuns >= 3) { app.slowRuns = 0; S.autoTier = r.tier - 1; r.setTier(S.autoTier); app.warm = 40; store(); } } else app.slowRuns = 0;
}
function layout() { const W = innerWidth || 1280, H = innerHeight || 720; let w = W, h = H; if (w / h < 1.6) h = w / 1.6; else if (w / h > 2.3) w = h * 2.3; stage.style.width = w + 'px'; stage.style.height = h + 'px'; document.documentElement.style.fontSize = h / 72 + 'px'; r.resize(w, h); app.warm = 30; }
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (!document.hidden) audio.wake(); }); // browsers hold sound back until the player does something, and phones may take it away again
addEventListener('resize', layout); addEventListener('blur', () => app.pause()); document.addEventListener('visibilitychange', () => { hush(document.hidden); if (document.hidden) app.pause(); }); addEventListener('contextmenu', e => e.preventDefault());
input.onNav = k => { if (app.busy) return; if (app.scene === 'fight' && !app.paused) { if (k === 'back') app.pause(); } else if (app.scene === 'story' && app.act?.def && !app.paused) { if (k === 'back') app.pause(); } else UI.nav(k); };
pad.build($('touch')); $('pz').addEventListener('click', app.pause);
// Tab swaps between making and trying, in both directions
addEventListener('keydown', e => { if (e.code !== 'Tab' || app.busy) return; const L = app.scene === 'fight' && !app.ended && app.s?.lab, b = document.querySelector('.ws #ts'); if (L || b) { e.preventDefault(); play('ok'); L ? L.back() : b.click(); } });
// the first tap on a phone or tablet takes the whole screen and turns it sideways, where the browser allows that
let asked = false; addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !app.touched) { app.touched = true; app.apply(); } }, true);
addEventListener('pointerup', e => { if (e.pointerType !== 'touch' || asked || S.touch === 'off') return; asked = true; if (!document.fullscreenElement && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) app.fullscreen(true); }, true);
UI.ui.app = app; bindBack(stage, () => { asked = false; }); layout(); app.apply(); demo(); requestAnimationFrame(frame);
(async () => { app.booting = true; try { await document.fonts?.ready; await rehearse(app.m.f[0].id, app.m.f[1].id, 'temple', 650); } catch (e) { console.error(e); } if (app.scene === 'load' || app.scene === 'demo') { app.scene = 'demo'; app.m = null; demo(); UI.title(); music('title'); } veil.className = 'out'; setTimeout(() => { if (!app.busy) veil.className = ''; }, 420); app.booting = false; })();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
if (/[?&]debug/.test(location.search) || location.protocol === 'http:' && /^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__sc = { forge, format, fighters, app, r, save, UI, STORY, step, input, Brain, audio, plates, story, talk };

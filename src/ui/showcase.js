// TARGET's own page: a short introduction (six lines, skippable, shown by itself once), and then the man himself on the
// live stage with everything he can do one button away.
import { CHARS, mix } from '../game/characters.js';
import { SIX } from '../game/target.js';
import { glow } from '../render/sprites.js';
import { emblemSvg } from '../render/emblem.js';
import { ui, $, $$, screen, setFocus, go, on, fighter } from './ui.js';
import { Booth } from './booth.js';
import { Session } from '../modes.js';
import { save, store } from '../core/save.js';
import { music, play } from '../core/audio.js';
import { say, openPack, hushNow } from '../story/speech.js';
const TAU = Math.PI * 2, UP = -Math.PI / 2, GOLD = '#f1c56a', SEAL = { sym: 'seventh', frame: 'none' }, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const WAY = [['s1', 'Special'], ['s2', 'Guard + special'], ['ult', 'Ultimate']];
let booth = null, film = null, skin = 0;
const shut = to => { film?.end(); hushNow(); booth?.close(); booth = null; ui.app.booth = null; to(); };
/** The page. back: where to go afterwards. */
export function showcase(back) {
  const a = ui.app, c = CHARS.target; if (!booth) { a.still(); booth = new Booth(a, { id: 'target', skin }); booth.at = .3; booth.z = 1.74; a.booth = booth; a.scene = 'booth'; music(c.music); }
  const leave = to => shut(to), again = () => showcase(back), dots = SIX.map((q, i) => { const r = i * TAU / 6 + UP; return `<circle cx="${(50 + Math.cos(r) * 34).toFixed(1)}" cy="${(50 + Math.sin(r) * 34).toFixed(1)}" r="6.5" fill="${q}"/>`; }).join('');
  screen(`<button class="btn d back" data-f>Back</button><div class="sig" style="--c:${c.color}"><div class="top"><i>${emblemSvg(SEAL, GOLD, '#ffe9bf')}</i><span>Creator Edition</span></div><h1 class="d">${c.name}</h1><h2>${c.role}</h2><blockquote>Limits are merely unfinished possibilities.</blockquote>
    <div class="prim"><svg viewBox="0 0 100 100" aria-hidden="true">${dots}<path d="M50 30 62 50 50 70 38 50Z" fill="#fff" stroke="${GOLD}" stroke-width="2"/></svg><p><b>Primordial Convergence</b>Not a seventh Current. It is what the other six do when they agree with each other.</p></div>
    <div class="ways">${WAY.map(([k, t]) => `<button class="way" data-f data-w="${k}"><small>${t}</small><b class="d">${c.moves[k].name}</b><span>${c.notes[k]}</span></button>`).join('')}</div>
    <div class="last"><button class="btn d" data-f id="ft">Fight</button><button class="btn d" data-f id="ts">Test</button><button class="btn d" data-f id="in">Introduction</button><button class="btn d" data-f id="rec">Record</button><div class="skins">${[0, 1, 2].map(i => `<button data-f data-s="${i}" class="${i === skin ? 'sel' : ''}" style="--s:${c.skins[i][0]}" aria-label="Colours ${i + 1}"></button>`).join('')}</div></div></div>
    <div class="poses"><button class="kb d" data-f data-p="enter">Entrance</button><button class="kb d" data-f data-p="cinema">Cinematic</button><button class="kb d" data-f data-p="6">Finisher</button><button class="kb d" data-f data-p="win">Victory</button></div>`, { cls: 'show7', back: () => (booth?.act ? booth.stop() : leave(back)) });
  booth.onact = A => { $('.show7')?.classList.toggle('wide', !!A && (A.wide || A.kind === 'ult' || A.kind === 6)); $('.show7')?.classList.toggle('acting', !!A); }; go('.back', () => leave(back), 'back');
  const said = k => say('target/target.' + k + (1 + (Math.random() * 2 | 0)), { small: 'menu' });
  $$('[data-w]').forEach(e => on(e, () => { booth.play(e.dataset.w); if (e.dataset.w === 'ult') setTimeout(() => booth && said('ult'), 420); })); $$('[data-p]').forEach(e => on(e, () => { const k = e.dataset.p; booth.play(k === '6' ? 6 : k); if (k !== '6') setTimeout(() => booth && said({ enter: 'in', cinema: 'ult', win: 'win' }[k]), k === 'enter' ? 1100 : 600); }));
  $$('[data-s]').forEach(e => on(e, () => { skin = +e.dataset.s; $$('[data-s]').forEach(q => q.classList.toggle('sel', q === e)); booth.load({ id: 'target', skin }, true); }));
  go('#ft', () => { const s = new Session('quick'); s.p1 = { id: 'target', skin }; leave(() => fighter(s, 1)); }, 'lock'); go('#ts', () => leave(() => a.lab({ id: 'target', skin }, again, 'Back to the showcase')), 'lock'); go('#in', () => intro(again)); go('#rec', () => leave(() => ui.archives('people', 'target', again)));
  setFocus($('[data-w=s1]'), true); openPack('target').then(() => { if (!save.met.target && booth && $('.show7')) { save.met.target = 1; store(); intro(again); } });
}
/** The ring inside the bell, signed six times, and the gap that everybody called a crack. */
function intro(then) {
  screen('<canvas class="reel"></canvas><button class="btn d skip" data-f>Skip</button>', { cls: 'intro7', back: () => film?.end(true) }); const cv = $('.reel'), g = cv.getContext('2d'), calm = save.settings.reduced; let k = 0, t0 = performance.now(), raf = 0, at = [], over = false, lit = 0; const L = ['s1', 's2', 's3', 's4', 's5', 's6'];
  const end = quick => { if (over) return; over = true; cancelAnimationFrame(raf); film = null; hushNow(); if (quick === undefined) return; then(); if (!quick) play('lock'); }; film = { end }; go('.skip', () => end(true), 'back'); setFocus($('.skip'), true);
  const next = i => { if (over) return; if (i >= L.length) { setTimeout(() => end(false), 500); return; } k = i; at[i] = performance.now(); if (i === 3) play('chord', ['target', 76, 2.4]); if (i === 4) booth.play('enter'); say('target/' + L[i], { end: () => setTimeout(() => next(i + 1), i === 2 ? 620 : 300) }); };
  const since = i => (at[i] ? (performance.now() - at[i]) / 1000 : -1), ring = (r, a, b, w, c, al = 1) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, a, b); g.stroke(); };
  const dot = (c, x, y, r, al) => { g.globalAlpha = clamp(al); g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); };
  function frame(now) {
    if (over || !cv.isConnected) return; raf = requestAnimationFrame(frame); const b = cv.getBoundingClientRect(), q = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(b.width * q), H = Math.round(b.height * q); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (!W) return; const t = (now - t0) / 1000, u = H / 720, out = soft((since(4) - .1) / 1.4), VW = W / u;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(u, 0, 0, u, 0, 0); g.globalAlpha = 1 - out; const bg = g.createRadialGradient(VW / 2, 320, 30, VW / 2, 330, 760); bg.addColorStop(0, '#1b0f3c'); bg.addColorStop(.5, '#0b0619'); bg.addColorStop(1, '#030207'); g.fillStyle = bg; g.fillRect(0, 0, VW, 720); if (out >= 1) return;
    const close = soft((since(1) - .4) / 4), gap = soft((since(3) - .3) / 1.1), dark = 1 - .55 * soft(since(2) / 1.2) + .55 * gap, z = 1 + close * 1.25 - gap * 1.05; g.save(); g.translate(VW / 2, 318); g.scale(z, z); g.translate(0, close * 168 * (1 - gap)); g.rotate(calm ? 0 : .02 * Math.sin(t * .4)); g.lineCap = 'butt'; g.globalCompositeOperation = 'lighter';
    ring(236, 0, TAU, 1.2, GOLD, .3 * dark * (1 - out)); for (let i = 0; i < 72; i++) { const a = i * TAU / 72; g.globalAlpha = .28 * dark * (1 - out); g.strokeStyle = GOLD; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * 244, Math.sin(a) * 244); g.lineTo(Math.cos(a) * (i % 6 ? 250 : 260), Math.sin(a) * (i % 6 ? 250 : 260)); g.stroke(); }
    for (let i = 0; i < 6; i++) { const w = clamp((t - .9 - i * .92) / .9), a0 = UP + .1 + i * (TAU - .2) / 6 + .035, a1 = a0 + ((TAU - .2) / 6 - .07) * soft(w), hot = w > 0 ? clamp(1.7 - (t - .9 - i * .92) * .5) : 0, c = mix(GOLD, SIX[i], clamp(hot + gap)); if (w <= 0) continue; if (lit <= i) { lit = i + 1; play('chord', ['target', [62, 65, 67, 69, 72, 74][i], 1.4]); } ring(178, a0, a1, 17, c, .9 * dark * (1 - out)); ring(178, a0, a1, 4, '#ffffff', (.25 + .5 * hot) * dark * (1 - out)); ring(150, a0 + .04, a1 - .02, 1.6, c, .6 * dark * (1 - out)); if (w < 1) dot('#ffffff', Math.cos(a1) * 178, Math.sin(a1) * 178, 34, 1); dot(SIX[i], Math.cos((a0 + a1) / 2) * 178, Math.sin((a0 + a1) / 2) * 178, 120, .22 * hot + .3 * gap * (1 - out)); }
    if (since(1) > 0) { const p = .5 + .5 * Math.sin(t * 2.6); dot('#9a68ff', 0, -178, 46 + 12 * p, (.3 + .3 * p) * (1 - gap)); } if (gap > 0) { const y = -330 + gap * 330, fade = 1 - out; const v = g.createLinearGradient(-14, 0, 14, 0); v.addColorStop(0, 'rgba(154,104,255,0)'); v.addColorStop(.5, '#ffffff'); v.addColorStop(1, 'rgba(154,104,255,0)'); g.globalAlpha = fade; g.fillStyle = v; g.fillRect(-14, -420, 28, y + 420 + gap * 210); dot('#9a68ff', 0, 0, 230 * gap, .9 * fade); dot('#ffffff', 0, 0, 70 * gap, fade); g.globalAlpha = gap * fade; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -46 * gap); g.lineTo(15 * gap, 0); g.lineTo(0, 46 * gap); g.lineTo(-15 * gap, 0); g.fill(); }
    g.restore(); g.globalAlpha = 1;
  }
  raf = requestAnimationFrame(frame); setTimeout(() => next(0), 500);
}
ui.showcase = showcase;

# Architecture

    src/core     save.js (settings, progression)  input.js (keys, pads, touch)  audio.js (synth)
                 replay.js (recorder, player, moments, storage)
    src/game     characters.js (stats, move graph)  choreo.js (poses per move)  poses.js (timeline)
                 fighter.js  spacing.js  combos.js (library, player)  match.js  ai.js
                 rng.js (seeded chance)  scenes.js (entrances, victories, ultimates)      no DOM, runs in Node
    src/render   sprites.js  rig.js  fx.js  arenas.js  hud.js  renderer.js  preview.js (combo library stage)
                 camera.js (shots)  domain.js (the six ultimate worlds)
    src/ui       ui.js (screens, focus navigation)  style.css  index.html
    src/story    script/ (every spoken line)  stage/ (scenes, fights, trials)  tale.js (runs a chapter)
                 director.js, acting.js, speech.js, duel.js, trials.js, chatter.js  lore.js  check.js (finds loose ends)
                 See STORY_ARCHITECTURE.md
    V5           game/format.js, arts.js, forge.js, stagecraft.js, target.js   core/fighters.js
                 render/powers.js, garb.js, worlds.js, emblem.js, chamber.js, target.js
                 ui/workshop.js, booth.js, lab.js, showcase.js   See CHARACTER_CREATOR.md
    src/training.js  objectives, demonstrations, input log
    src/modes.js match sequences and rewards
    src/main.js  loop, scene switching, quality governor
    tools        build.mjs  serve.mjs  make-font.mjs  measure.mjs (combat figures)
                 browser.mjs (drives headless Edge or Chrome)  qa.mjs (browser checks)  shots.mjs (every screen)
                 sheet.mjs (contact sheets)  film.mjs (video)  perf.mjs, entry.mjs, hitch.mjs (timing)  sound.mjs (levels)
                 story-run.mjs (plays the story)  storyboard.mjs (a picture per line)  script-doc.mjs
                 story-perf.mjs, story-memory.mjs  audio/ (voices, music and effects; Python, not needed to build)
    media        recordings, packed into dist/media by build.mjs
    tests        sim.mjs  save-v2.json (a save written by V2)

## Decisions

- **Made fighters are data.** `format.js` validates, `forge.js` registers the result in the same tables the six live in, and everything after that treats them alike. A match and a replay carry the file, so a recording outlives a deleted fighter.
- **Simulation and presentation are separate.** `Match.step()` runs at a fixed 60 Hz and pushes events (`hit`, `erupt`, `ko`). The renderer turns those into particles, sound and HUD. The tests play whole matches headlessly.
- **Timing.** On a 60 Hz display each frame runs exactly one step and draws the newest state, so there is no judder and no interpolation delay. On other refresh rates poses and positions are interpolated.
- **Animation.** A pose is 14 numbers (hip, lean, head, hand and foot targets, roll, turn). Two-bone inverse kinematics solves the limbs. A move is a timeline of wind-up, strike and follow-through poses that always starts from the pose the body is in, so nothing resets between moves. Feet are planted in the world and only leave the floor to step.
- **Spacing.** `spacing.js` measures how far each body reaches from its current pose and keeps the two apart by that amount, so the gap changes with size and stance. A strike steps its owner in or out until the limb lands at contact distance. Passing moves (slides, teleports, jumps over) opt out.
- **Combos.** Each move names what light and heavy lead to. Inputs are buffered for 9 frames, 16 during a move. The combo library is a list of routes through that graph; training previews, demonstrations and the CPU all play the same routes by pressing buttons, so none of them can go out of date.
- **Scenes.** Entrances, victories and ultimate gatherings are timelines like any attack, played by `scenes.js` inside the simulation. That keeps them deterministic and testable. Their cues are events; light and sound live in the renderer.
- **Seeded chance.** Anything random in a match comes from `rng.js`, seeded per match. Effects use `Math.random`, because they never influence a fight.
- **Replays** store the seed, the fighters and the run-length encoded buttons, about 3 to 4 KB a match, and play the match again. Seeking backwards replays from the start, which takes a few milliseconds. The last frame is checked against a checksum. `RULES` in `replay.js` must go up whenever a change alters fights; older replays are then listed but not played.
- **Camera.** A set of shots with damped springs between them. Every shot is widened until the fighters fit.
- **Build.** `build.mjs` wraps each ES module in a function and inlines everything into one HTML file, because browsers refuse ES modules on `file://`. It supports named imports, `import * as` and named exports with one name per `const`, and stops with an error on anything else.

## Performance rules

Measured on a Ryzen 5 3500U with Vega 8. JavaScript takes 2 to 3 ms a frame; the GPU is the limit.

- Large path strokes are the expensive operation. Glow, rain, shockwaves and petals are small baked images, which batch well.
- Arenas are painted once into parallax layers. Empty columns are skipped when drawing.
- HUD text and frames are cached and repainted only when their content changes.
- Effect sprites are baked before the round starts.
- Browsers compile a graphics program the first time each kind of drawing appears, up to 0.4 seconds each here. That was the stall in V1 and V2. The loading curtain therefore rehearses the fight: both ultimates, specials, entrances, a knockout, the live HUD and the arena's rare events are drawn behind it. Each fighter and arena is rehearsed once per visit. **A new kind of effect has to appear in that rehearsal** (`run` in `main.js`); `tools/entry.mjs` shows when one is missing.
- Pictures painted once are painted by the processor and then handed to the graphics card (`paint` and `print` in `sprites.js`), which avoids compiling programs for brushes used a single time.
- Reading pixels back from the graphics card blocks. Do it only on processor-side canvases.
- The effects setting scales particle counts. Minimal also drops afterimages and impact frames.
- Auto quality starts at Medium and steps down after three bad 90-frame windows in a row. It never steps up mid-session.

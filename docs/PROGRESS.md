# Progress

## Going back V5.3, 25 December 2026

Asked for by the first people who played it on a phone.

- Every screen that can be left has a Back button at the top left. The page before a Campaign or Tournament fight had none
- A swipe in from the left edge goes back, and so do the back gesture and button of the device. They used to leave the game. On the title they still do
- In a fight they pause. The thumbstick is not affected
- Going back before a fight leads to the page of the mode, where Carry on keeps the place. It used to end the run
- The Archives return to where they were opened
- Settings has three columns: the last two Touch options were hidden behind the buttons at the bottom

## TARGET never loses V5.2.1, 25 December 2026

- TARGET cannot be beaten in the Campaign on any difficulty. Before, the Expert CPU beat him in 41% of matches on Easy and 2% on Normal
- Closed: landing a few hits and running out the clock (it worked even on Expert), five draws in a row, and damage through his guard below half health
- On every difficulty his health stops at half, and if time runs out the round is his
- 2,160 matches, nine kinds of challenger on four difficulties, three of them never losing health: no round lost (`node tools/unfair.mjs 60 6`)
- Every other mode is unchanged: there he can still be beaten

## Longer last fight, phone controls V5.2, 25 December 2026

- TARGET toys with you for longer and lets some attacks land. On Hard and Expert his health never goes below half, and he still does not lose
- Both fighters have more health in that fight. Rounds last about 30 to 40 seconds; they were 11 to 21
- Phones: a thumbstick that appears under the thumb, seven round buttons, one-tap Power (guard and special), buttons that show what is ready, vibration
- Settings, Touch: thumbstick or arrows, button size, visibility, vibration
- The first tap asks for the full screen, sideways, where the browser allows it. iPhones do not: use Add to Home Screen
- The Expert CPU, playing as you, beats TARGET in 40% of matches on Easy, 2% on Normal and none on Hard or Expert (60 matches each). Six kinds of challenger on Hard and Expert: 720 matches, no round lost
- Tried in a simulated touchscreen only, at three sizes. Not on a real phone

## The Unfair Campaign V5.1, 25 December 2026

Version 5 is kept as the git tag `v5`.

- The Campaign has seven fights. TARGET is the last, on every difficulty
- Hard and Expert are unfair on purpose. The first six hit harder, last longer, see sooner and slip a few attacks. Easy and Normal keep their old first six
- On Hard and Expert TARGET does not lose: no challenger won a match, or a round
- "Try again" repeats the fight you lost. Before, it restarted the Campaign
- Beating the sixth rival already counts as finishing the Campaign
- Every other mode is unchanged

How often the Expert CPU, playing as you, wins each fight (`node tools/unfair.mjs`):

| | One of the five | Echo | TARGET |
|---|---|---|---|
| Easy | 100% | 95% | 40% |
| Normal | 99% | 84% | 4% |
| Hard | 33% | 17% | 0% |
| Expert | 17% | 6% | 0% |

100 matches each; "one of the five" is measured in the first fight. On Hard and Expert TARGET was also tried against an opponent that reacts instantly, one with his own mind, one that only guards, one that only runs and one that hits everything: 1,200 matches, no round lost.

## Create Your Legend V5, 25 December 2026

Version 4 is kept as the git tag `v4-checkpoint`. Results and gaps are in [V5_REPORT.md](V5_REPORT.md).

- Fighter Workshop, library, Testing Chamber, import and export
- 12 energies, 28 abilities, four recorded Workshop voices, themes
- TARGET: seventh fighter, showcase, voice, theme, Archives entry, Sandbox version
- Made fighters and TARGET in Quick Fight, Versus, Training, Survival and Tournament, with replays
- The six, the story and the rules are unchanged from V4
- Next: listen to all of it, and try it on a real phone

## The Fractured Realm V4, 25 December 2026

Version 3 is kept as the git tag `v3-checkpoint`. Results and gaps are in [V4_REPORT.md](V4_REPORT.md); what could come next is in [EXPANSION_ROADMAP.md](EXPANSION_ROADMAP.md).

- Story: eight chapters, scenes, story fights, walks, trials, challenges, checkpoints, three difficulties
- 574 recorded lines, a soundtrack, recorded effects, five volumes, subtitles
- Three new arenas, seven supporting characters, the Archives
- Combat rules, moves, balance and replays are unchanged from V3

Everything below was written for earlier versions.

## Done

- Engine, six fighters with 18 abilities, four arenas, HUD, menus, results, settings, key remapping
- Modes: Quick Fight, Versus, Training, Campaign, Survival, Tournament
- XP, unlocks, skins, 12 achievements, records, all saved locally
- Keyboard, gamepad and touch input; fullscreen; offline support; GitHub Pages workflow (manual trigger)

## Combat Evolution V2, 24 December 2026

Version 1 is kept as the git tag `v1`.

- Spacing, combos, animation, CPU behaviour, camera and combo display rebuilt; 92 attack animations, none shared between fighters
- 42 combos, six finishers, combo breaker, running, chase jump
- Training: combo library with live previews, demonstrations, objectives, input history, collision boundaries, slow motion

Before and after, 108 CPU matches at Hard each (`tools/measure.mjs`):

| | V1 | V2 |
|---|---|---|
| Frames with bodies overlapping | 15.4% | 3.3% |
| Same, during combos | 21.3% | 4.7% |
| Frames closer than 100 px on the ground | 22.7% | 0.7% |
| Typical distance | 120 px | 203 px |
| Arena width used per round | 979 px | 1317 px |
| Combos of 4+ hits per round | 2.7 | 3.1 |
| Attack repeats the previous one | 9.9% | 3.2% |
| Moves in regular use per fighter | 8.3 | 13.3 |
| Round length | 29 s | 39 s |

Most of the remaining overlap is limbs making contact. Torsos cross in about 0.4% of frames.

## Test results, V2

- `npm test` passes in under a minute, on two different seeds. It covers the rules, all 42 combos against all six rivals from two distances and at the wall (756 runs), spacing in all 36 pairings, balance and difficulty.
- 720 CPU matches per run: every fighter wins between 43% and 58%. Each difficulty beats the one below at least 76% of the time.
- In a browser: all six modes finish, a V1 save loads with its progress and keys, a combo typed with real key events is recognised and saved, touch and a simulated gamepad work, and the file opens from disk with no network requests.
- Frame rate at 1920x1080 on the Ryzen 5 3500U with Vega 8, headless Edge, two Expert CPUs: Medium averages 57 to 60 fps, High 59 to 60. Under 1% of frames are late in most runs; the worst run had 2.3%.
- Known: an occasional single stall of up to 0.3 s, seen in V1 and V2, in a different arena each time. Cause found in V3, see the report.
- Footage is in `footage/`: `before.webm`, `after.webm` and `after-effects-off.webm`, with frame sheets.

## Cinematic Evolution V3, 25 December 2026

Version 2 is kept as the git tag `v2-checkpoint`. The comparison is in [V3_REPORT.md](V3_REPORT.md).

- Entrances, victories and ultimate cinematics for all six fighters; cinematic camera; living arenas; replays with highlights
- Audio engine rewritten: a voice per fighter, victory themes, select and results music, arena events
- Loading curtain that prepares the fight, animated title, performing fighters on the select screen, achievement emblems
- New settings: camera, match intros, ultimate cinematics

## Test results, V3

- `npm test`: 31 checks pass. New ones cover exact replays, entrances and victories that never change a fight, skipping, and short later ultimates.
- 720 CPU matches: every fighter wins between 47% and 54% in the last run, 44% to 58% across runs. Each difficulty beats the one below at least 75% of the time.
- `npm run qa`: 10 browser checks pass. A save written by V2 keeps its XP, achievements, combos and keys; all six modes finish; the file opens from disk with no network requests; keyboard, simulated gamepad and two-finger touch at three sizes work; replays end on the same frame as the match; damaged or blocked storage does not stop the game; memory stays at 4 MB over 24 matches; reduced motion shows no roll, letterbox, shake or flash.
- After that run only the loading rehearsal and one ambient sound changed. The keyboard check was repeated on the final build, not the whole set.
- Every screen, entrance, ultimate, victory and arena was inspected as stills, on desktop and phone sizes.

## Not verified

- Gamepads and real touchscreens: simulated input only, not tried on hardware.
- Sound: every sound and track was measured (`tools/sound.mjs`: none missing, silent or clipping), but nobody has listened to it. Whether it sounds good is open.
- Motion: judged from stills and frame sheets, not by playing.
- Whether the last long stalls in the Volcanic Ruins are gone. Run `node tools/versus.mjs <V2 dist> dist` on an idle computer.
- Firefox and Safari.
- Offline mode for the hosted version. The test browser refuses service workers, so only the cached file list was checked. The downloaded copy needs no connection either way.
- The GitHub Pages workflow has not been run, because nothing has been published.
- Balance between human players. The figures above are CPU against CPU.

## Known issues

- Loading takes 2 to 3 seconds the first time a fighter or arena appears.
- Seeking far into a long replay pauses briefly.
- Replays stop playing when the fighting rules change. They stay listed and can be deleted.

## Ideas

- Export a highlight as a video file
- An arena-specific entrance or finisher

- Throws, to answer heavy guarding
- Online play is out of scope while the game has no backend

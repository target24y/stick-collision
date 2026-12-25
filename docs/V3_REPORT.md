# V3 compared with V2

25 December 2026. Measured on the target machine (Ryzen 5 PRO 3500U, Vega 8) in headless Edge at 1920x1080, Medium.

## What changed

| | V2 | V3 |
|---|---|---|
| Entrances | Both stand still under a VS card | One per fighter, skippable, short on a rematch |
| Ultimates | Arena dims, then the attack | Six different worlds, each with its own camera move, then the attack. Later ones in a match take half as long |
| Victories | One shared pose blend | One per fighter, skippable |
| Camera | Follows the midpoint | Shots with eased moves for entrances, ultimates, finishers, the last blow and the win. Cinematic, Subtle or Off |
| Neon City | Still signs | Animated adverts, flyover traffic and train, brown-outs, reflections in the wet floor |
| Last Temple | Petals | Cloud banks, wind that moves petals, flags and lanterns together, mist, cranes |
| Volcanic Ruins | Still lava | Moving lava sea, pulsing flows, eruptions, smoke, heat haze |
| The Void | Floating rocks | Galaxy, planet, islands, and a second sky that opens through the ring |
| Loading | None | Slash curtain with the match-up and a tip |
| Menus | Working screens | Colliding title, fighters perform their entrance on the select screen, achievements with emblems, results that build up |
| Replays | None | Whole match or best moments, seeking, four speeds, spectator camera, eight saved |
| Sound | Shared hit sounds, one track per arena | A voice per fighter, victory themes, select and results music, arena events, music that rises with the fight |
| Download | 317 KB (101 KB compressed) | 435 KB (138 KB compressed) |

The fighting rules, combos and controls are V2's.

## Frame rate

V2 and V3 in the same browser, taking turns every few seconds, three rounds, median (`tools/versus.mjs`):

| | V2 fps | V3 fps | V2 late frames | V3 late frames | V2 worst | V3 worst |
|---|---|---|---|---|---|---|
| Last Temple | 60.2 | 60.2 | 1.1% | 0.0% | 242 ms | 32 ms |
| Neon City | 60.3 | 60.2 | 0.0% | 0.3% | 33 ms | 27 ms |
| Volcanic Ruins | 56.9 | 60.1 | 1.8% | 1.1% | 137 ms | **584 ms** |
| The Void | 60.2 | 58.6* | 0.0% | 0.7% | 34 ms | 241 ms* |

\* Another game started on this computer during the last V3 segment in the Void.

Single runs on a busy computer varied from 50 to 60 fps for both versions, which is why the runs alternate.

## The freeze

V1 and V2 froze for up to 0.3 seconds now and then. The cause was the browser compiling a graphics program the first time each kind of drawing appeared. V3 draws all of them behind the loading curtain.

- From a cold start, five fights in a row had no frame over 33 ms.
- **It is not proven gone.** The comparison above still caught one stall of 584 ms in the Volcanic Ruins. An earlier one of 598 ms there came from a timing run that skipped the loading curtain. Tracing it gave one more, of 448 ms, with the game's own code idle, but another game was already running on the computer by then. The rehearsal was made denser afterwards, and that last change has not been timed on an idle computer.

The cost is loading time. The first launch takes about 4 to 6 seconds, later ones about 2. The first fight with new fighters and a new arena waits 2 to 3 seconds, one with everything already seen 0.7. The last change adds a little to that.

## What did not work

- **Reading layers back from the graphics card** to find their empty parts cost over two seconds at launch, in V2 as well. The processor now paints those pictures.
- **Rehearsing in the title screen's quiet mode** missed the round wipe and combo counter, which then froze in the fight.
- **A fixed time budget for the rehearsal** marked fighters as done when their ultimate had been skipped.
- **The first timing results after that fix** looked perfect because they skipped the player's real path. `perf.mjs` now goes through the curtain.

## Footage

`footage/v2.webm` and `footage/v3.webm` show the same four match-ups in the same order. `v2-frames.jpg` and `v3-frames.jpg` are stills from them. Videos are not in git because of their size.

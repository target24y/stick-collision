# V5 report: Create Your Legend

25 December 2026. Nothing has been published, and nothing was spent.

## What was added

- **Fighter Workshop.** Make a fighter, live on the game's own stage: colours, body, clothes, 12 energies, 28 abilities, attributes, fighting style, entrance, victory, ultimate opening, story, voice and theme. See [CHARACTER_CREATOR.md](CHARACTER_CREATOR.md).
- **Library.** Search, sort, favourite, duplicate, rename, delete, import, export. Six guests to start from.
- **Testing Chamber.** The Seventh Room, with live figures for the fighter being made.
- **Balanced and Sandbox.** Balanced fighters enter every ordinary mode except the Campaign. Sandbox ones stay out of Survival, Tournament and the records.
- **TARGET, the Seventh Signature.** A seventh fighter with his own moves, voice, theme, ultimate, page, introduction and Archives entry, and a Sandbox version without limits. See [TARGET_CHARACTER_PROFILE.md](TARGET_CHARACTER_PROFILE.md).

The six, the story and the rules are V4's. The same 72 seeded matches between the six come out step for step as they did in V4.

## Checked on the final build

| What | Result |
|---|---|
| Rules, combos, balance, AI, replays, story (`npm test`) | All pass |
| 18 browser checks (`npm run qa`) | All pass, in one run |
| Whole story, played by a program on Normal | All eight chapters finish with no page errors. Two fight remarks did not come up in that run (ch2/f05, ch3/f05) |
| A save and two replays written by the real V4 | Progress, settings and story place kept; both replays play back exactly |
| Saves from V2 and V3 | Kept |
| 12 broken or hostile import files | All turned away; nothing ran and nothing was lost |
| Every control in the Workshop, by arrow keys | All reachable |
| Opened by double-clicking; offline after "Keep story offline" | Both work |

## Balance

Computer against computer, both at Hard. An even fighter wins 50%.

| | Matches won against the six |
|---|---|
| TARGET | 48% of 1,200 |
| Random Balanced fighters | 48% of 1,200 |
| The six guests | 37% to 57%, 150 matches each |

## Speed

This computer (Ryzen 5 PRO 3500U, Vega 8), 1920x1080 window, Medium quality.

| | Average | Slowest 1% of frames |
|---|---|---|
| Two of the six, Neon City | 60 fps | 18.1 ms |
| TARGET and Titan, Neon City | 60 fps | 20.4 ms |
| Two made fighters, Neon City | 60 fps | 20.1 ms |
| The same two pairs, the Seventh Room | 60 fps | 18.8 and 19.6 ms |

Medium was the only quality measured. The first fight with a fighter not seen before loads for about 3 seconds, as in V4; after that, under one.

## Size

33 MB, of which 32 MB is sound. The page is 1.0 MB.

## Problems found and fixed on the way

- The results screen crashed if a player's first ever win was with a made fighter.
- Pressing Down on the main menu skipped "Fighter Workshop".
- Two sounds and a counter in TARGET's shorter ultimate raised errors.
- Four abilities (Snare, Satellites, Surge, Grasp) won far less than the others and were strengthened.

## Not checked

- **Nobody has listened to the new sound.** 114 voice lines, TARGET's theme and the Workshop's themes were measured for level and clipping, not heard.
- How it feels to people: whether TARGET is fun, and whether the Workshop is clear on first use.
- Real phones, touchscreens and gamepads. All were simulated.
- Firefox and Safari.
- GitHub Pages itself. Paths are relative, but nothing has been put online.
- Voices installed on the device, which differ between computers.

On phones the short notes under each attribute are hidden to make room.

Footage: `footage/v5-frames.jpg`, and `footage/v5-footage.webm` on this computer only.

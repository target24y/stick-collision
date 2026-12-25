# V4 report: The Fractured Realm

25 December 2026. Nothing has been published, and nothing was spent.

## What was added

- **Story mode.** Eight chapters with an ending: 32 scenes, 16 fights with their own rules, 7 walks, 6 rhythm trials and 6 endurance trials. New Story, Continue, chapter choice, recaps, 35 challenges, three difficulties. Every scene can be skipped and watched again. It saves at every step.
- **Voices.** 574 lines, 34.7 minutes, all with subtitles. See [VOICE_REGISTRY.md](VOICE_REGISTRY.md).
- **Music and effects.** 21 music files and 40 recorded effects, with separate volumes for music, effects, dialogue and ambience under a master. See [AUDIO_DESIGN.md](AUDIO_DESIGN.md).
- **Places.** The Well, Ysmere and the Meridian, also playable in the other modes once unlocked.
- **The Archives.** 72 entries, a map, a timeline, relationships and a picture gallery. They open up as the story is played.
- **Remarks** from the fighters in ordinary matches. They can be turned off.

Combat rules, moves, balance and replays are V3's. One line changed in `src/game`: how far a leg may straighten, which only story poses use.

## Checked on the final build

| What | Result |
|---|---|
| Rules, combos, balance, AI, replays, story and save checks (`npm test`) | All pass |
| 15 browser checks (`npm run qa`) | All pass, though not in one run: see below |
| Whole story, start to finish, played by a program on all three difficulties | Every chapter finishes with no page errors |
| A save made by V3 | XP, wins and settings kept; the story starts fresh |
| Opened by double-clicking | A match and a recorded story line play, with no network requests |
| Offline, after "Keep story offline" | All 29 sound packs kept; the game opens and a story scene plays with the network off |
| No sound files at all | Scenes play on subtitles, fights on built-in sounds |
| Browser that blocks sound until a click | Subtitles run; sound starts at the first click |
| Memory | 6.6 MB after two and after three passes through all chapters |
| Credentials, personal details or outside addresses in code and build | None found |

The browser checks ran in groups, several browsers at once. The gamepad and touch checks each failed once that way and passed when run with less going on. The gamepad check allowed only 60 ms for a press and now waits for the attack.

The story and memory runs came just before two last small changes: the camera at the end of chapter 5, and clearing a leftover subtitle from the chapter-complete screen. Both were checked by eye, and chapters 5 and 8 were played through again afterwards on Normal.

### Speed

Measured on this computer (Ryzen 5 PRO 3500U, Vega 8) in a 1920x1080 window. The game draws at 1382x778 here and scales up, as V3 did.

| | Average | Slowest 1% of frames |
|---|---|---|
| V3, Last Temple and Void | 56 to 57 fps | 19.7 ms |
| V4, the same two | 56 to 57 fps | 19.7 ms |
| V4, the three new arenas | 56 to 57 fps | 20.3 ms |
| V4, 13 story moments | 55 to 57 fps | 19.6 ms |

V4 costs no measurable speed. A story piece is ready in about 0.8 seconds. Two of the 13 moments, each the first in its run, had one pause of 0.11 to 0.13 seconds.

### Size

30 MB, of which 29 MB is sound. The page is 0.8 MB, and sound loads one chapter at a time.

## Not checked

- **Sound has not been heard by anyone.** Files were measured, and voices were put through a speech recogniser. Whether the acting, music and mix are good is open. This matters most.
- Whether the story is moving, funny or well paced. The program that played it presses buttons; it does not judge.
- How long a person takes to play it.
- Real phones, touchscreens and gamepads. All were simulated.
- Firefox and Safari.
- GitHub Pages itself. Paths are relative and the same files work from a local server, but nothing has been put online.
- Difficulty for people. The figures come from the computer playing.

## Known limits

- The voices are synthetic, not actors. The distant ones (Aren, the Echoes) are hard to follow without subtitles.
- Scenes are drawn by the game's own engine: stick figures, camera moves and painted backdrops, not filmed animation.
- Two story fights are hard on Fierce: Voltage against Inferno in chapter 4, and Frost's last stand in chapter 5. The computer won them 1 and 2 times in 8. After two losses the game offers to carry on.

## Tools considered and not used

- **Creative Claw:** its free credits are for personal, non-commercial evaluation only.
- **ElevenLabs, free plan:** no commercial rights.

Everything used is listed in [ASSET_LICENSES.md](ASSET_LICENSES.md).

## Footage

`footage/v4-story.webm`, 56 seconds with sound, from chapters 1, 3, 6 and 8. It is not in Git because of its size. `footage/v4-story-frames.jpg` shows stills from it.

## Going back

The tag `v3-checkpoint` is V3 exactly as it was. V4 is on the branch `v4-fractured-realm`.

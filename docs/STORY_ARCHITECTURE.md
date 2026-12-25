# How story mode is built

The engine underneath (`src/game`) is V3's and does not know the story exists.

## Files

    src/story/script/     what people say: one file per chapter, plus core.js (remarks in ordinary matches)
    src/story/script.js   reads those files
    src/story/stage/      what happens while they say it, and the list of pieces each chapter is made of
    src/story/chapters.js the chapters: name, hero, place, picture, blurb, recap
    src/story/director.js runs a scene written in the stage language
    src/story/acting.js   poses and moods for actors
    src/story/speech.js   plays a line, shows its subtitle, knows when it is over
    src/story/trials.js   the playable passages that are not fights: Walk, Gale, Tune
    src/story/duel.js     fights with a story rule
    src/story/tale.js     walks through a chapter: checkpoints, retries, challenges, rewards
    src/story/chatter.js  remarks in ordinary matches
    src/story/lore.js     the Archives: entries, timeline, relationships, map
    src/story/credits.js  the credits screen
    src/story/check.js    audit(): finds loose ends in all of the above
    src/render/cinema.js  the stage: camera, light, curtain, letterbox
    src/render/plates.js  illustrations      src/render/props.js   objects
    src/render/cast.js    supporting cast    src/render/realms.js  the three new places
    src/ui/story.js       story screens and the Archives
    src/core/media.js     loads sound packs

Words, staging, rules, pictures, sounds and saves are separate, so each can change alone. **Translating** the game means translating `script/*.js`, `lore.js`, `chapters.js` and the goals in `stage/*.js`; nothing else holds story text. Line ids stay the same, so recordings and staging keep working.

## A line

    c04 titan soft | Wait. Take the lantern.
    c20 nar soft | ...until my hands. Well. || I beat on that door until my hands— well.

`id speaker [delivery] | what is recorded || what the subtitle says, when that differs`. Deliveries: soft, low, slow, quick, loud, far.

## The stage language

One row is one moment. Commands on a row are separated by `;` and happen together. A row that is only a line id is spoken, and the scene waits for it. `a01 &` speaks without waiting. `#` starts a comment.

| Command | Does |
|---|---|
| `place temple`, `music mystery`, `amb rain`, `sfx bell 50`, `sting triumph` | Where we are and what we hear. `-` switches off. |
| `in titan 330 -1 rest 0` | Bring somebody on: x, direction, pose, costume. `in echo:phantom ...` gives a person another name. |
| `titan go 60 offer -1` / `run` / `at` / `face 1` / `out` | Move: where to, then which pose and direction |
| `titan mood soft` | calm sad shut wide glad soft hard fierce |
| `titan offer` | Any pose in `ACTS` |
| `titan fade .7 60`, `shake 3`, `tilt .2`, `like 3` | See-through, trembling, leaning, recoloured |
| `prop table 200 0 1`, `put table x 90`, `gone table` | Objects |
| `cut x y zoom`, `cam frames x y zoom`, `track titan` | Camera. y is measured from the floor, upwards negative. |
| `plate city 2200`, `plate -` | Show an illustration over the given number of frames, or put it away |
| `black 40`, `open 40`, `white .8`, `dim .4`, `bars 0`, `quake 10` | Light and shake |
| `fx ring titan -90 #fff` | ring floor star dust rocks shards smoke flame glow spark bolt |
| `title A\|B`, `note A\|B`, `wait 60`, `hush`, `clear` | Captions, pauses, silence, empty stage |

## A chapter

`N#` in a stage file is a list of pieces played in order:

    ['scene', 'a']
    ['walk',  { hero, place, items: [[thing, x, 'line ids', archive id], ...], exit, goal }]
    ['gale',  { hero, place, kind: roof|snow|void|fire|bell|cantor, period, ... }]
    ['tune',  { hero, place, notes, calls, ... }]
    ['fight', { hero, place, foe: { id, ai, hp, skin }, rule: { type, ... }, barks, goal, how }]

Fight rules: `beat yield waves quiet guard last peace breath rage` (see the top of `duel.js`). A duel watches the match from outside. It never edits the match engine, so ordinary fights and replays cannot be affected. Duels are not recorded as replays; `RULES` in `replay.js` is unchanged from V3 and V3 replays still play.

## Saving

Everything lives in `save.story`:

    { v: 1, at: { ch, node } | null, open, done: {}, seen: {}, lore: {}, art: {}, medals: {}, level, fin }

`at` is written at the start of every piece, so closing the game costs one scene or one fight at most. V3 saves have no `story` and get a fresh one; nothing else in them is touched. When the shape of `save.story` changes, raise `v` and convert in `load()`.

## Sound packs

`tools/build.mjs` turns `media/` into scripts under `dist/media/`: one for effects, one per piece of music, one per chapter of dialogue. A page opened by double click may not fetch files, but may run a script beside it, so packs work from disk, from a server and offline. Only the current chapter's dialogue is kept in memory, with ten decoded lines and three pieces of music. A missing pack is never an error: scenes run on subtitles and music falls back to V3's synthesiser.

## Adding things

- **A chapter:** a script file, a stage file, one row in `chapters.js`. Record with `tools/audio/voices.py`.
- **An Archive entry:** one row in `lore.js`. `need: 5` opens it after chapter 5; `find: 'hook'` when that item is looked at. Each paragraph has its own gate.
- **A place:** one entry in `realms.js`, and one in `UNLOCKS` if it should be earned.
- **A person:** one entry in `cast.js`, a profile in `voices.json`, a name and colour in `speech.js`.

Then run `npm test`. The audit names anything missing, misspelled or never used.

# Fighter file format

The tables come from the game's own lists. To change them, edit `src/game/format.js` and run `node tools/workshop-doc.mjs`.

A fighter is a JSON file: `name.fighter.json`. It holds words, colours, numbers and names from lists. It cannot hold code.

## Example

```json
{
  "format": "stick-collision/fighter",
  "v": 1,
  "uid": "fpreset000",
  "kind": "balanced",
  "name": "Quillon",
  "title": "Margins of the Archive",
  "alias": "",
  "realm": "The Archives, third floor",
  "persona": "Corrects people. Is usually right.",
  "phrase": "I will put you in the footnotes.",
  "story": "Pell hired Quillon to copy damp books before they fell apart. The ink got on their hands and did not want to leave. Now, when Quillon is angry, sentences come out of the walls.",
  "lines": {
    "enter": "One round. Then tea.",
    "win": "And that is how the story goes.",
    "ult": "Last word."
  },
  "emblem": {
    "sym": "blade",
    "frame": "none"
  },
  "shape": {
    "height": 1.02,
    "bulk": 0.9,
    "head": 0.98,
    "hands": 1.1,
    "stance": 0.3,
    "poise": 0.5
  },
  "look": {
    "main": "#eeeeff",
    "second": "#ff5577",
    "energy": "#8888ff",
    "body": "ink",
    "eyes": "band",
    "head": "brim",
    "neck": "collar",
    "shoulders": "none",
    "chest": "seam",
    "arms": "wraps",
    "legs": "boots",
    "waist": "tails",
    "aura": "runes",
    "trail": "brush"
  },
  "style": {
    "gait": "frost",
    "temper": "wary",
    "enter": "walk",
    "win": "bow",
    "cine": "draw",
    "voice": "marble",
    "motif": "riddle",
    "tone": "reed",
    "finish": "wild"
  },
  "power": {
    "energy": "ink",
    "s1": "wave",
    "s2": "farside",
    "ult": "court",
    "n1": "Running Hand",
    "n2": "Turn the Page",
    "n3": "Unwritten Chapter"
  },
  "stats": {
    "speed": 5,
    "power": 5,
    "agility": 4,
    "stamina": 4,
    "energy": 6,
    "recovery": 6
  }
}
```

Several fighters in one file: `{ "format": "stick-collision/fighters", "v": 1, "fighters": [ ... ] }`, up to 40.

## Rules for reading a file

- One function, `clean()` in `src/game/format.js`, reads every fighter, wherever it came from: a file, the browser's storage, a replay or the editor.
- It builds a new object from the known fields. Unknown fields are dropped. Nothing is copied across, evaluated or run.
- A wrong or missing value becomes the default. A number outside its range is moved to the nearest end.
- Text is cut to length, stripped of control characters, and escaped wherever it is shown.
- Colours are checked, rounded, and lightened if they would vanish against a black body.
- A single fighter should be under 64 KB. Files over 512 KB are refused before they are read.
- A file that is not in this format is refused with a sentence saying so. One from a newer version of the format is read as far as this version understands it, and the player is told.
- Importing the same fighter twice keeps one. A different fighter with the same `uid` gets a new one.

## Fields

| Field | What |
|---|---|
| `format`, `v` | `stick-collision/fighter`, `1` |
| `uid` | Who this is. `f` and letters or digits |
| `kind` | `balanced` or `sandbox` |
| `name`, `title`, `alias`, `realm`, `persona`, `phrase`, `story` | Text. Longest: 16, 28, 24, 28, 60, 80, 600 characters |
| `lines.enter`, `lines.win`, `lines.ult` | Text. Longest: 90, 90, 60 |
| `emblem.sym`, `emblem.frame` | From the lists below |
| `look.main`, `look.second`, `look.energy` | Colours, `#rrggbb` |
| `look`: the rest | From the lists below |
| `style` | From the lists below |
| `power.energy`, `s1`, `s2`, `ult` | See [ABILITY_WORKSHOP.md](ABILITY_WORKSHOP.md) |
| `power.n1`, `n2`, `n3` | Names of the three powers. Longest: 22, 22, 24 |

### Shape

| Field | Lowest | Highest | Usual |
|---|---|---|---|
| `height` | 0.92 | 1.12 | 1 |
| `bulk` | 0.86 | 1.42 | 1 |
| `head` | 0.84 | 1.2 | 1 |
| `hands` | 0.8 | 1.5 | 1 |
| `stance` | -1 | 1 | 0 |
| `poise` | -1 | 1 | 0 |

### Stats

Whole numbers. Balanced: 1 to 9 each and exactly 30 in all; a file with any other total is levelled to 30. Sandbox: 1 to 20 each, no total.

| Field | What it changes |
|---|---|
| `speed` | Walking and dashing |
| `power` | Damage of every hit |
| `agility` | Jump height, and a second jump from 8 |
| `stamina` | Health, guard and dashes |
| `energy` | How fast bars fill, and a fourth bar from 7 |
| `recovery` | Stamina comes back and specials recharge |

### Lists

| Field | Choices |
|---|---|
| `gait` | `phantom` `titan` `shadow` `voltage` `frost` `inferno` |
| `temper` | `calm` `eager` `proud` `wary` `playful` `cold` |
| `body` | `ink` `deep` `ash` `pale` |
| `eyes` | `keen` `round` `slit` `calm` `single` `hollow` `band` |
| `head` | `none` `spikes` `crest` `long` `knot` `horns` `antlers` `crown` `halo` `hood` `brim` `fins` `blaze` |
| `neck` | `none` `scarf` `twin` `cape` `mantle` `collar` `ribbons` |
| `shoulders` | `none` `plates` `single` `spines` `feathers` `shards` `discs` |
| `chest` | `none` `core` `sigil` `straps` `ribs` `plate` `seam` |
| `arms` | `none` `wraps` `bracers` `gauntlets` `rings` `claws` |
| `legs` | `none` `boots` `greaves` `wraps` `anklets` `talons` |
| `waist` | `none` `sash` `tails` `panels` `cord` |
| `aura` | `none` `haze` `motes` `rings` `runes` `tongues` `orbit` |
| `trail` | `ribbon` `twin` `flame` `wire` `facets` `brush` `dust` |
| `finish` | `clean` `sharp` `wild` |
| `sym` | `star` `eye` `flame` `wave` `moon` `peak` `leaf` `bolt` `key` `spiral` `crown` `blade` `hand` `gate` `knot` `seed` |
| `frame` | `none` `ring` `diamond` `shield` `hexagon` `double` `sun` |
| `enter` | `streak` `drop` `rise` `strike` `walk` `tumble` `door` `kneel` `fall` `stride` |
| `win` | `leave` `roar` `sit` `leap` `turn` `laugh` `bow` `arms` `salute` `meditate` |
| `cine` | `coil` `lift` `hang` `call` `still` `gather` `draw` `split` |
| `voice` | `none` `ash` `reed` `marble` `flint` `device` |
| `motif` | `rise` `fall` `call` `march` `lull` `riddle` `oath` `storm` |
| `tone` | `bell` `string` `brass` `glass` `reed` `wire` |

## Changing the format

Adding a choice to a list, or a new optional field with a default, needs no new version. Renaming or removing one does: raise `VERSION` and translate the old shape at the top of `clean()`.

## Where things are kept

All in the browser's local storage, each apart from the others: `stick-collision:fighters` (the shelf), `stick-collision:bench` (unsaved work), `stick-collision:v1` (progress), `stick-collision:replays`.

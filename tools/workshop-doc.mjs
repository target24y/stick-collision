// Writes docs/ABILITY_WORKSHOP.md and docs/CUSTOM_FIGHTER_FORMAT.md from the lists the game itself reads, so the
// tables can never disagree with the game. node tools/workshop-doc.mjs
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
import { ENERGY, ARTS, ARTS_OF } from '../src/game/arts.js';
import { PARTS, STATS, BUDGET, LOW, HIGH, SAND_HIGH, TEXT, SHAPE, PRESETS, FORMAT, VERSION, MAX_FILE, MAX_PACK } from '../src/game/format.js';
const put = (f, t) => { writeFileSync(resolve(import.meta.dirname, '../docs', f), t.trim() + '\n'); console.log(f); }, arts = s => ARTS_OF(s).map(k => `| \`${k}\` | ${ARTS[k].name} | ${ARTS[k].note} |`).join('\n');
put('ABILITY_WORKSHOP.md', `
# Ability Workshop

The tables come from the game's own lists. To change them, edit \`src/game/arts.js\` and run \`node tools/workshop-doc.mjs\`.

A made fighter's powers are two choices that multiply: **what it does** (an art) and **what it is made of** (an energy). ${ARTS_OF('s1').length} specials, ${ARTS_OF('s2').length} second specials and ${ARTS_OF('ult').length} ultimates in ${Object.keys(ENERGY).length} energies.

## Energies

Each energy changes how a hit behaves, and has its own drawing, particles, sound and ultimate world. None is a recolour of another.

| Id | Name | Trait | What it does |
|---|---|---|---|
${Object.entries(ENERGY).map(([k, e]) => `| \`${k}\` | ${e.name} | ${e.trait} | ${e.note} |`).join('\n')}

TARGET's energy, Primordial Convergence, is his own and cannot be chosen.

## Special (free, with a cooldown)

| Id | Name | What it does |
|---|---|---|
${arts('s1')}

## Second special (Guard + special, one energy bar)

| Id | Name | What it does |
|---|---|---|
${arts('s2')}

## Ultimate (three energy bars)

| Id | Name | What it does |
|---|---|---|
${arts('ult')}

The finisher comes from the fighting style. The opening of the ultimate (\`cine\`) is chosen separately, and the world it happens in belongs to the energy.

## How a power is built

1. \`ARTS[id].make(name, hand(energy))\` returns an ordinary move: start-up, active and recovery frames, cost or cooldown, and things to do on given frames.
2. \`hand\` offers four verbs: \`shoot\`, \`pillar\`, \`zone\` and \`pulse\`. Each passes through the energy's \`shot()\` and \`tick()\`.
3. The renderer looks up the energy's name in \`src/render/powers.js\` and draws it. The simulation never draws.

## Adding to it

- **An art:** one row in \`ARTS\`. The editor, validator, CPU, tests and this page pick it up.
- **An energy:** one row in \`ENERGY\`, one entry in \`P\` in \`powers.js\`, one world in \`worlds.js\`, and words for its names in \`ADJ\` in \`format.js\`.

Then run \`npm test\`. It checks that every ability connects, in every energy, for every fighting style.

Changing the numbers of an existing art changes how old replays with made fighters play out. Raise \`RULES\` in \`src/game/match.js\` when that happens after a release.

## Balance

Measured with CPU against CPU at Hard, 1,200 random fighters against the original six: 48% of matches won. By power, win rates run from 40% (Blink, Repel) to 56% (Volley, Rush), give or take about 5 points each.
`);
put('CUSTOM_FIGHTER_FORMAT.md', `
# Fighter file format

The tables come from the game's own lists. To change them, edit \`src/game/format.js\` and run \`node tools/workshop-doc.mjs\`.

A fighter is a JSON file: \`name.fighter.json\`. It holds words, colours, numbers and names from lists. It cannot hold code.

## Example

\`\`\`json
${JSON.stringify(PRESETS[0], null, 2)}
\`\`\`

Several fighters in one file: \`{ "format": "${FORMAT}s", "v": ${VERSION}, "fighters": [ ... ] }\`, up to ${MAX_PACK}.

## Rules for reading a file

- One function, \`clean()\` in \`src/game/format.js\`, reads every fighter, wherever it came from: a file, the browser's storage, a replay or the editor.
- It builds a new object from the known fields. Unknown fields are dropped. Nothing is copied across, evaluated or run.
- A wrong or missing value becomes the default. A number outside its range is moved to the nearest end.
- Text is cut to length, stripped of control characters, and escaped wherever it is shown.
- Colours are checked, rounded, and lightened if they would vanish against a black body.
- A single fighter should be under ${MAX_FILE / 1024} KB. Files over ${MAX_FILE * 8 / 1024} KB are refused before they are read.
- A file that is not in this format is refused with a sentence saying so. One from a newer version of the format is read as far as this version understands it, and the player is told.
- Importing the same fighter twice keeps one. A different fighter with the same \`uid\` gets a new one.

## Fields

| Field | What |
|---|---|
| \`format\`, \`v\` | \`${FORMAT}\`, \`${VERSION}\` |
| \`uid\` | Who this is. \`f\` and letters or digits |
| \`kind\` | \`balanced\` or \`sandbox\` |
| ${['name', 'title', 'alias', 'realm', 'persona', 'phrase', 'story'].map(k => `\`${k}\``).join(', ')} | Text. Longest: ${['name', 'title', 'alias', 'realm', 'persona', 'phrase', 'story'].map(k => TEXT[k]).join(', ')} characters |
| \`lines.enter\`, \`lines.win\`, \`lines.ult\` | Text. Longest: ${TEXT.enter}, ${TEXT.win}, ${TEXT.ult} |
| \`emblem.sym\`, \`emblem.frame\` | From the lists below |
| \`look.main\`, \`look.second\`, \`look.energy\` | Colours, \`#rrggbb\` |
| \`look\`: the rest | From the lists below |
| \`style\` | From the lists below |
| \`power.energy\`, \`s1\`, \`s2\`, \`ult\` | See [ABILITY_WORKSHOP.md](ABILITY_WORKSHOP.md) |
| \`power.n1\`, \`n2\`, \`n3\` | Names of the three powers. Longest: ${TEXT.n1}, ${TEXT.n2}, ${TEXT.n3} |

### Shape

| Field | Lowest | Highest | Usual |
|---|---|---|---|
${Object.entries(SHAPE).map(([k, q]) => `| \`${k}\` | ${q[0]} | ${q[1]} | ${q[2]} |`).join('\n')}

### Stats

Whole numbers. Balanced: ${LOW} to ${HIGH} each and exactly ${BUDGET} in all; a file with any other total is levelled to ${BUDGET}. Sandbox: ${LOW} to ${SAND_HIGH} each, no total.

| Field | What it changes |
|---|---|
${STATS.map(q => `| \`${q.id}\` | ${q.note} |`).join('\n')}

### Lists

| Field | Choices |
|---|---|
${Object.entries(PARTS).map(([k, l]) => `| \`${k}\` | ${l.map(p => `\`${p.id}\``).join(' ')} |`).join('\n')}

## Changing the format

Adding a choice to a list, or a new optional field with a default, needs no new version. Renaming or removing one does: raise \`VERSION\` and translate the old shape at the top of \`clean()\`.

## Where things are kept

All in the browser's local storage, each apart from the others: \`stick-collision:fighters\` (the shelf), \`stick-collision:bench\` (unsaved work), \`stick-collision:v1\` (progress), \`stick-collision:replays\`.
`);

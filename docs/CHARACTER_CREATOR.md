# Fighter Workshop

Main menu, **Fighter Workshop**. Make a fighter, write who they are, test them, and take them into a match. Everything stays in the browser. No account, no server.

## The shelf

Room for 60 fighters. Search by name, title, alias, home or energy; show everyone, favourites, Balanced or Sandbox; order by last edited, name, most played or first made.

For each: edit, test, favourite, duplicate, rename, export, delete (it asks first). **Import** takes one or many files, or drop them on the page. **Export all** saves the shelf in one file. Six guests are there to fight as, or to start from.

## The bench

The figure on the left is the game itself, not a picture: every change is worn and performed at once.

| Page | What |
|---|---|
| Colour | Primary, secondary and energy colour |
| Body | Height, build, head, hands, stance, poise, skin, eyes |
| Gear | Head, neck, shoulders, chest, arms, legs, waist, aura, motion trail |
| Power | Energy, special, second special, ultimate, their names, hit finish. See [ABILITY_WORKSHOP.md](ABILITY_WORKSHOP.md) |
| Nature | Balanced or Sandbox, six attributes |
| Motion | Fighting style, temper, entrance, victory, ultimate opening |
| Story | Name, title, alias, home, personality, phrase, story, emblem |
| Voice | Voice, three lines, theme and its instrument |

**Shuffle** changes only the open page. **Undo** goes back up to 60 steps. **Reset** returns to how the fighter was when opened. Unsaved work survives a closed browser and is offered back.

## Balanced and Sandbox

| | Balanced | Sandbox |
|---|---|---|
| Attributes | 30 points, 1 to 9 each | No total, 1 to 20 each |
| Versus, Training, Quick Fight | Yes | Yes |
| Survival, Tournament | Yes | No |
| Earns experience, counts in records | Yes | No: the result says "Casual match" |
| Campaign, Story | No | No |

The Campaign and the Story belong to the six they were written for. The game says why whenever somebody cannot be chosen.

Proportions do not change reach. The fighting style does, so nobody wins by being tall.

## Testing Chamber

**Test** opens the Seventh Room with the fighter as they are now, saved or not. It shows damage per second, longest string, energy, the last move's frames, and what each power does. Pause for the rival's behaviour and difficulty, combo library, slow motion and collision boundaries. **Back to the bench** returns to the same page with Undo intact.

## Voices

Four recorded voices (Ash, Reed, Marble, Flint) speak 22 ready-made lines each. Lines a player writes appear as subtitles, or can be read by a voice installed on the device, if it works offline. Nothing typed ever leaves the device.

## In the code

| File | What |
|---|---|
| `src/game/format.js` | The file format, its limits and its validator |
| `src/game/arts.js` | Energies and abilities |
| `src/game/forge.js` | Turns a file into a fighter the match understands |
| `src/game/stagecraft.js` | Entrances, victories and ultimate openings to choose from |
| `src/core/fighters.js` | The shelf and the unfinished fighter |
| `src/render/garb.js`, `powers.js`, `worlds.js`, `emblem.js` | Clothes, energies, ultimate worlds, emblems |
| `src/ui/workshop.js`, `booth.js`, `lab.js` | The screens, the live stage, the chamber's instruments |

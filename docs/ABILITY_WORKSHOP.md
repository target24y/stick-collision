# Ability Workshop

The tables come from the game's own lists. To change them, edit `src/game/arts.js` and run `node tools/workshop-doc.mjs`.

A made fighter's powers are two choices that multiply: **what it does** (an art) and **what it is made of** (an energy). 11 specials, 9 second specials and 8 ultimates in 12 energies.

## Energies

Each energy changes how a hit behaves, and has its own drawing, particles, sound and ultimate world. None is a recolour of another.

| Id | Name | Trait | What it does |
|---|---|---|---|
| `lightning` | Lightning | Quick | Everything you throw travels faster. |
| `fire` | Fire | Uplift | Hits lift the rival off the floor. |
| `ice` | Ice | Chill | Hits slow the rival for a moment. |
| `shadow` | Shadow | Veiled | Shots fade from sight on the way. |
| `cosmic` | Cosmic | Drawn | Shots lean towards whoever they are meant for. |
| `crystal` | Crystal | Splinter | Wears a guard down almost twice as fast. |
| `light` | Light | Dazzle | Hits hold the rival a little longer. |
| `gravity` | Gravity | Pull | Hits drag the rival towards you. |
| `wind` | Wind | Carry | Hits push the rival much further away. |
| `primordial` | Primordial | Growing | Weak up close, stronger the further it has come. |
| `ink` | Ink | Stain | Leaves a mark that blooms a moment later. |
| `bloom` | Bloom | Give back | Every hit returns a little stamina and energy. |

TARGET's energy, Primordial Convergence, is his own and cannot be chosen.

## Special (free, with a cooldown)

| Id | Name | What it does |
|---|---|---|
| `lance` | Lance | A thin, fast shot straight ahead. |
| `orb` | Orb | A large, slow sphere that owns the space in front of you. |
| `volley` | Volley | Three small shots, one after another. |
| `wave` | Ground wave | Runs along the floor and sweeps their feet away. Jump over it. |
| `arc` | Falling arc | Thrown high, lands hard, and bursts where it falls. |
| `recall` | Returning blade | Flies out, turns round and comes back. It can hit from behind. |
| `rush` | Rush | Straight through them. You come out on the other side. |
| `step` | Blink | Vanish, then strike from behind. |
| `snare` | Snare | Marks a spot in front of you. Whoever stands there a moment later is thrown up. |
| `repel` | Repel | Shrug off a hit and throw everything near you away. |
| `orbit` | Satellites | Three lights circle you and strike whatever they touch. |

## Second special (Guard + special, one energy bar)

| Id | Name | What it does |
|---|---|---|
| `rise` | Rising line | Three eruptions march away from you. |
| `grasp` | Grasp | Reaches up from under the rival, wherever they are. |
| `spiral` | Rising spiral | Three hits upwards. Good for getting out of a corner. |
| `charge` | Charge | An armoured run that ends at the far wall. |
| `wheel` | Wheel | Four turning hits that keep moving forward. |
| `surge` | Surge | A burst around you, then five seconds of faster, harder hits. |
| `rain` | Rain | Five strikes fall around the rival. |
| `well` | Well | A knot in the air that drags the rival in, then lets go. |
| `farside` | Far side | Opens a door behind the rival and fires back through it. |

## Ultimate (three energy bars)

| Id | Name | What it does |
|---|---|---|
| `nova` | Nova | Everything you have, in every direction. |
| `storm` | Marching storm | A line of strikes falls away from you across the arena. |
| `court` | Pursuit | The floor follows the rival wherever they run. |
| `comet` | Comet | One enormous shot. Nothing stops it. |
| `beam` | Beam | A line of light as long as the arena. |
| `blitz` | Blitz | One dash. If it lands, nine more follow. |
| `break` | Break | Leap, land, and let the ground carry it both ways. |
| `horizon` | Event horizon | The whole arena leans towards one point. |

The finisher comes from the fighting style. The opening of the ultimate (`cine`) is chosen separately, and the world it happens in belongs to the energy.

## How a power is built

1. `ARTS[id].make(name, hand(energy))` returns an ordinary move: start-up, active and recovery frames, cost or cooldown, and things to do on given frames.
2. `hand` offers four verbs: `shoot`, `pillar`, `zone` and `pulse`. Each passes through the energy's `shot()` and `tick()`.
3. The renderer looks up the energy's name in `src/render/powers.js` and draws it. The simulation never draws.

## Adding to it

- **An art:** one row in `ARTS`. The editor, validator, CPU, tests and this page pick it up.
- **An energy:** one row in `ENERGY`, one entry in `P` in `powers.js`, one world in `worlds.js`, and words for its names in `ADJ` in `format.js`.

Then run `npm test`. It checks that every ability connects, in every energy, for every fighting style.

Changing the numbers of an existing art changes how old replays with made fighters play out. Raise `RULES` in `src/game/match.js` when that happens after a release.

## Balance

Measured with CPU against CPU at Hard, 1,200 random fighters against the original six: 48% of matches won. By power, win rates run from 40% (Blink, Repel) to 56% (Volley, Rush), give or take about 5 points each.

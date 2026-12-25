# Game design

## Core loop

Space, commit, convert. Every hit can lead somewhere: light continues the string, heavy branches, special ends it. Branches differ per fighter. A launcher (guard + heavy) can be followed with a jump into an air string. After three hits, one energy bar buys that fighter's finisher. Two bars buy a way out of someone else's combo.

| Resource | Rules |
|---|---|
| Health | 109 to 120. Later hits in a combo do less damage, down to 34%. |
| Stamina | Dash costs 20, heavies 8, guarding costs 2.5 per damage point. Empty means a guard break. |
| Energy | Three bars, filled by dealing and taking damage. Resets each round. |
| Cooldown | The neutral special only, 2.8 to 4.5 seconds. |

Fairness limits: hit stun shrinks through a combo, juggles end after ten hits, rising from the floor is protected, guarded damage cannot knock out.

## Fighters

| Fighter | Plan | Special | Guard + special (1 bar) | Ultimate (3 bars) |
|---|---|---|---|---|
| Phantom | Mobility, double jump | Phase Strike, through the rival | Rising Gale, anti-air | Velocity Break |
| Titan | Armour and damage | Ground Breaker, floor wave | Iron Charge, armoured rush | Worldbreaker |
| Shadow | Position tricks | Umbral Step, teleport behind | Grasping Dark, hands from below | Eclipse Dimension |
| Voltage | Ranged pressure | Arc Bolt | Overcharge, 6 s of stronger hits | Thunder Ascension |
| Frost | Space control | Shard Volley, chills | Glacier Rise, ice wall | Absolute Zero, freezes |
| Inferno | Constant offence | Ember Shot | Flame Cyclone | Supernova |

## Movement identities

| Fighter | Reads as |
|---|---|
| Phantom | Low, quick, kicks and spins, slides through and out the other side |
| Titan | Planted, big wind-ups, stomps and overhead blows |
| Shadow | Hovers, bends the wrong way, vanishes mid-string |
| Voltage | Twitchy bounce, many short hits, leaps in |
| Frost | Upright, dance turns, long blade arcs |
| Inferno | Swaying, wide round arcs, rolling kicks |

## Entrances, ultimates and victories

Each fighter has one of each. They reuse the fighting skeleton and never change the result of a fight.

| Fighter | Entrance | Ultimate | Victory |
|---|---|---|---|
| Phantom | Crosses the screen twice before stopping | The world stretches into speed lines and he strikes from everywhere at once | Already leaving, two fingers over the shoulder |
| Titan | Drops from the sky | The arena dims, rocks lift, and the landing raises a ring of stone | Beats his chest, then stands like a door |
| Shadow | Rises out of a pool on the floor | The arena is replaced by an eclipse full of other Shadows | Bows, then sits down on nothing |
| Voltage | Arrives as lightning, shadow-boxes | Storm light, a bolt into the raised hand, then into the rival | Jumps twice, finger-gun |
| Frost | Walks in over her own ice | A snowflake opens behind her, spires grow, the rival freezes | One slow turn while an ice flower grows in her palm |
| Inferno | Walks out of fire | Pulls the light into a star between the hands and lets go | Stamps and laughs at the ceiling |

Pacing rules, so none of it outstays its welcome:

- The full entrance is 3.4 seconds for both fighters together and plays once. Rematches use a 1.2 second version. Any attack button skips it.
- A fighter's first ultimate in a match gathers for 1.4 seconds. Later ones take about half that.
- Victories last 1.9 seconds between rounds and 2.9 at the end, and can be skipped.
- Settings can shorten or remove entrances and shorten ultimates.

## Camera

Medium framing by default. It leans in slightly on long strings, moves in for an ultimate, holds on the last blow, then eases back. Both fighters stay in the frame. Settings has Cinematic, Subtle and Off. Reduced motion implies Off, and also removes flashes, shake and slow motion.

## Replays

Every match except Training is recorded. Results offers the whole match and its best moments: big combos, ultimates, breakouts, clutch wins and the last blow. Playback has pause, four speeds, seeking, a spectator camera and a hidden HUD. The newest eight saved replays are kept on the device.

## CPU

The CPU sees the rival through a delay of 28, 20, 15 or 12 frames (Easy to Expert), presses the same buttons as a player and pays the same costs. Each fighter has its own preferred range, aggression and ability distances. It switches between holding, baiting, rushing, zoning, retreating and crossing over, and avoids repeating what it just did.

## Progression

Matches give XP. Level 2 opens Voltage and Volcanic Ruins, 3 Shadow, 4 alternate skins, 5 Inferno and The Void, 8 Eclipse skins. Versus and Training always have everything. Settings has an Unlock everything switch.

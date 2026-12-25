# Audio design

**Nobody has listened to this audio while making it.** It was written, performed and mixed by programs and checked by measurement. Levels, clipping, pace, pitch and intelligibility were measured; whether it is *moving* was not, and cannot be, by the tool that made it. Listen before release.

## The Last Note

The whole score comes from one idea in the story. The bell has six notes, one per Current:

| Weight | Ember | Hush | Still | Spark | Drift |
|---|---|---|---|---|---|
| D | F | G | A | C | D above |

Together they are one open chord. The old bell plays five and stops, and the ear waits for the sixth. The main theme does the same and never finishes. Every hero's theme starts on their own note. Only the last cue, `dawn`, lets the tune end.

## Music

| Piece | For |
|---|---|
| theme | Title, menus, story front page |
| phantom, titan, shadow, voltage, frost, inferno | The six |
| mystery, sorrow, reveal, hearth, meridian | Moods in scenes |
| echoes, friends | Story fights against an enemy, and against somebody you like. Each has a second, fuller layer that rises with the fight. |
| finale | Chapter 8 |
| dawn | The end, and results |
| found, triumph, end | Short: something noticed, a chapter finished, the last bar |

Temple, Neon City, Volcanic Ruins and the Void keep V3's live synthesised music in ordinary matches.

Composed as code (`tools/audio/music.py`) and played by a small sampler (`tools/audio/synth.py`) on CC0 orchestral recordings. Loops are cut on the bar with their echo folded back in. Pieces cross-fade.

## Effects

V3's synthesiser stays, and forty short recordings are layered over it by event: body hits and slams on heavy blows, metal on guards, glass on ice and broken guards, stone and drum on quakes, a gong at the bell.

Each fighter is recognisable by ear through their own scale, instrument and swing, all synthesised:

| | Instrument | Swing |
|---|---|---|
| Phantom | Two high, slightly detuned strings | A thin hiss of air |
| Titan | Low brass with a drum under it | A sub-bass push |
| Shadow | A slow sine that slides flat | A falling hum |
| Voltage | Square-wave chirps | An electric zip |
| Frost | Glass, with a high overtone | A high ring |
| Inferno | Fifths with a rush of flame | A broad whoosh |

Sounds that repeat many times a round vary in pitch by up to 7% each time. Recorded layers also pick one of several takes at random. Where something happens on screen sets where it is heard.

## The mix

    effects, ambience --> dip --\
    music --> dip (moments) --> dip (speech) --> glue compressor --> limiter --> out
    speech --------------------------------------------------------^

- Speech bypasses the compressor, so a loud fight cannot push it down.
- While somebody speaks, music drops to 42% and effects to 62%. At default settings speech sits 17 to 21 dB above the music.
- Five volumes: master, music, effects, dialogue, ambience.
- Browsers forbid sound before the first key or click. Until then scenes run on subtitles.

## What was measured

| | |
|---|---|
| Dialogue | See [VOICE_REGISTRY.md](VOICE_REGISTRY.md) |
| Music | 21 files, loudness -15 to -19 dB, peaks at or below 0.92 |
| Every effect, track and place | `node tools/sound.mjs`: none silent, missing or clipping |

    node tools/sound.mjs                             levels of everything the game can play
    python tools/audio/music.py <vsco> [track]       render the music
    python tools/audio/sfx.py <cc0 folder> <vsco>    master the effects
    python tools/audio/voices.py <kokoro> us|gb      record the dialogue

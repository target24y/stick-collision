# Asset registry

Everything in the game that was not drawn or written as code, plus the tools that made it. All acquired 25 December 2026. No money was spent.

## In the game

| Asset | Made by | Source | Licence | Commercial use | Redistribution | Credit needed | Changed | Where |
|---|---|---|---|---|---|---|---|---|
| 574 spoken lines | Generated with Kokoro-82M v1.0 (hexgrad) through sherpa-onnx 2.0.4 (k2-fsa) | [Model card](https://huggingface.co/hexgrad/Kokoro-82M), [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | Model and runtime: Apache-2.0 | Yes | Yes | Given in the credits, including the model's own training credits: Koniwa (CC BY 3.0), SIWIS (CC BY 4.0) | Voices blended, pitched, levelled | `media/voice/` |
| 21 pieces of music | Composed for this game | Instrument recordings: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), Versilian Studios | CC0 1.0 | Yes | Yes | No; given anyway | Played by a sampler, mixed | `media/music/` |
| 114 more spoken lines (V5: Target and the four Workshop voices) | As above | As above | Apache-2.0 | Yes | Yes | Given with the others | New mixes of the same published synthetic voices | `media/voice/target/`, `media/voice/workshop/` |
| "The Seventh Beat" (V5) | This project | `tools/audio/convergence.py`, oscillators only, no recordings | Original | Yes | Yes | - | - | `media/music/` |
| Workshop clothes, energies, emblems, ultimate worlds, the Seventh Room, Target (V5) | This project | `src/render`, `src/game` | Original, drawn by code | Yes | Yes | - | - | - |
| Workshop themes and energy sounds (V5) | This project | `src/core/audio.js`, `src/render/powers.js` | Original, synthesised in the browser | Yes | Yes | - | - | - |
| Most of 40 effects | rubberduck | [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) | CC0 1.0 | Yes | Yes | No; given anyway | Trimmed, levelled, some repitched | `media/sfx/` |
| Impact effects | qubodup | [Impact](https://opengameart.org/content/impact) | CC0 1.0 | Yes | Yes | No; given anyway | As above | `media/sfx/` |
| Drum, gong and cymbal effects | Versilian Studios | VSCO 2 CE, as above | CC0 1.0 | Yes | Yes | No | As above | `media/sfx/` |
| Collision typeface | This project | `tools/make-font.mjs` | Original | Yes | Yes | - | - | `src/assets/` |
| Characters, places, illustrations, props, interface, icon | This project | `src/render`, `static` | Original, drawn by code | Yes | Yes | - | - | - |
| Story, script, names | This project | `src/story` | Original | Yes | Yes | - | - | - |
| Synthesised sounds and V3 arena music | This project | `src/core/audio.js` | Original | Yes | Yes | - | - | - |

`tools/audio/sfx.py` lists which recording each effect came from. Small interface text uses fonts already on the player's device (Bahnschrift on Windows, with fallbacks); they are not distributed.

"Original" work here was made with Claude (Anthropic). How far copyright protects AI-assisted work differs between countries. Take advice before relying on exclusive rights in it.

## Used to make it, not shipped

| Tool | Licence |
|---|---|
| espeak-ng pronunciation data, bundled with the speech model | GPL-3.0. Used on this computer only; none of it is in the game. |
| NumPy, SciPy, python-soundfile | BSD |
| FFmpeg with LAME, from imageio-ffmpeg | LGPL/GPL. Used to encode only. |

V5's recordings were encoded with python-soundfile (libsndfile and its LAME encoder, LGPL) instead of FFmpeg. Not shipped.

## Considered and rejected

| Service | Why |
|---|---|
| Creative Claw, free credits | Terms limit free credits to personal, non-commercial evaluation. Not used. |
| ElevenLabs, free plan | No commercial rights on the free plan. Not used. |

No voice was cloned. No real person, actor, game or film was imitated.

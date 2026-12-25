# Voice registry

The story: 574 lines, 34.7 minutes. V5 adds 114 lines. Every line was generated on this computer before release; the game only plays files back.

- **Model:** Kokoro-82M v1.0 by hexgrad, Apache License 2.0, for software and weights. Its credits ask for two datasets to be named: Koniwa (CC BY 3.0) and SIWIS (CC BY 4.0). The in-game credits do.
- **Run with:** sherpa-onnx 2.0.4, Apache License 2.0. Used while building, not shipped.
- **Nobody was cloned.** Each voice is a weighted mix of the model's own published synthetic voices. No recording of a person was supplied, and no actor took part.
- **Cost:** nothing. No account, no service, no key.

Settings live in `tools/audio/voices.json`, along with the pronunciations of invented names. `tools/audio/voices.py` records anything missing or changed. See [AUDIO_DESIGN.md](AUDIO_DESIGN.md).

## Cast

| Who | Accent | Mix | Speed | Shift | Manner |
|---|---|---|---|---|---|
| Phantom | American | am_puck 50%, am_michael 30%, am_echo 20% | 0.93 | +0 | restrained, youthful, thoughtful |
| Titan | American | am_onyx 45%, am_michael 35%, am_fenrir 20% | 0.92 | -1.3 | deep, calm, dignified |
| Shadow | British | bm_fable 60%, bm_lewis 40% | 0.95 | -0.4 | controlled, dry, sophisticated |
| Voltage | American | af_bella 60%, af_jessica 40% | 1.08 | +0.8 | expressive, fast, youthful |
| Frost | British | bf_isabella 50%, af_heart 30%, af_nicole 20% | 0.88 | -0.3 | calm, measured, precise |
| Inferno | American | am_fenrir 70%, am_adam 30% | 1.04 | -0.6 | intense, warm, commanding |
| Ilune, the Cantor | British | bf_emma 80%, bf_alice 20% | 0.9 | -1.4 | older, gentle, unhurried |
| Narrator (the same voice, on purpose) | British | bf_emma 80%, bf_alice 20% | 0.9 | -1.4 | older, gentle, unhurried |
| Marrow | British | bm_george 55%, am_santa 45% | 1.0 | +0.6 | elderly, amused |
| Pell | American | af_sarah 60%, af_kore 40% | 0.98 | -0.5 | practical, warm |
| Tam | American | af_sky 60%, af_jessica 40% | 0.98 | +3.4 | small child |
| Wren | British | bf_lily 60%, af_sky 40% | 0.94 | +3.8 | small child, sleepy |
| Aren | American | am_puck 50%, am_michael 30%, am_echo 20% | 0.96 | +0.7 | Phantom's voice, heard from across a hall (distant effect) |
| Echoes | American | am_echo 50%, af_river 50% | 0.86 | -1.2 | neither young nor old; hollow (distant effect) |

Added in V5, 114 lines, about four minutes:

| Who | Accent | Mix | Speed | Shift | Manner |
|---|---|---|---|---|---|
| Target | British | bm_daniel 55%, bm_george 20%, am_michael 25% | 0.9 | -0.7 | calm, intelligent, quietly amused |
| Ash (Workshop) | American | am_eric 50%, am_onyx 30%, af_river 20% | 0.9 | -0.8 | low and unhurried |
| Reed (Workshop) | American | af_nova 50%, am_liam 25%, af_sky 25% | 1.06 | +0.6 | light and quick |
| Marble (Workshop) | British | bf_alice 55%, bf_isabella 30%, af_kore 15% | 0.92 | -0.5 | cool and exact |
| Flint (Workshop) | American | am_adam 45%, am_fenrir 35%, am_santa 20% | 0.98 | -1.0 | rough and warm |

These five have not been through the speech recogniser.

Aren uses Phantom's mix, slightly higher and further away, because Phantom is made from him.

## Measurements

"Understood" is how much of the script Windows' built-in offline speech recogniser got right. It is an old recogniser that struggles with short exclamations and invented names, so it is only useful for comparing voices.

| Who | Lines | Median pitch, Hz | Words a second | Understood |
|---|---|---|---|---|
| Phantom | 115 | 128 | 3.72 | 83% |
| Titan | 67 | 106 | 3.18 | 67% |
| Shadow | 70 | 125 | 3.02 | 72% |
| Voltage | 94 | 216 | 3.92 | 71% |
| Frost | 62 | 197 | 2.94 | 73% |
| Inferno | 57 | 145 | 4.05 | 75% |
| Ilune, the Cantor | 30 | 178 | 3.04 | 59% |
| Narrator | 22 | 178 | 3.12 | 79% |
| Marrow | 16 | 182 | 3.20 | 62% |
| Pell | 16 | 184 | 3.63 | 88% |
| Tam | 7 | 235 | 3.03 | 58% |
| Wren | 1 | 233 | 3.23 | 51% |
| Aren | 4 | 129 | 3.59 | 32% |
| Echoes | 13 | 141 | 2.67 | 47% |

No line clips (highest peak 0.92), none has a silent gap over 1.1 seconds, and all sit between -18.1 and -20.5 dB.

## What this does not tell you

**Nobody has listened to these recordings.** Whether a reading is moving, funny or flat is unknown. Measurements catch broken files, wrong pace and mumbling, not acting.

Worth hearing first, because the recogniser did worst on them:

- Aren (32%) and the Echoes (47%). Both have a distant effect on purpose, but may be too hard to follow without subtitles.
- The Cantor (59%) and Tam (58%).
- Titan. The first version was close to unintelligible to the recogniser (about 30%) and was recorded again, less deep, at 67%.

To change a voice, edit its profile and run `voices.py`; only that voice is recorded again.

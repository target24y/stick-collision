// Which sound packs exist, filled in by tools/build.mjs: name -> { v: content hash, kb: size }. Empty means no
// recordings were built, and the game falls back to its own synthesiser and to silent, timed subtitles.
export const MEDIA = {};
/** Loop lengths of the recorded music in seconds, also from the build. */
export const LOOPS = {};

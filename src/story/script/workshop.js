// What a fighter made in the Workshop can say aloud. Four voices each know every line. The words must match SAID in
// game/format.js exactly: that is how a fighter's line finds its recording. A test compares the two.
import { SAID } from '../../game/format.js';
export const VOICES = ['ash', 'reed', 'marble', 'flint'];
export const WORKSHOP = VOICES.map(v => ['enter', 'win', 'ult'].map(k => SAID[k].map((t, i) => `${v}.${k[0]}${i} ${v}${k === 'ult' ? ' loud' : ''} | ${t}`).join('\n')).join('\n')).join('\n');

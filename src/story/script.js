// The spoken text of the game, parsed once from the plain rows in script/. Another language would be another folder.
import { CH1 } from './script/ch1.js';
import { CH2 } from './script/ch2.js';
import { CH3 } from './script/ch3.js';
import { CH4 } from './script/ch4.js';
import { CH5 } from './script/ch5.js';
import { CH6 } from './script/ch6.js';
import { CH7 } from './script/ch7.js';
import { CH8 } from './script/ch8.js';
import { CORE } from './script/core.js';
import { WORKSHOP } from './script/workshop.js';
import { TARGET } from './script/target.js';
export const PACKS = { workshop: WORKSHOP, target: TARGET, ch1: CH1, ch2: CH2, ch3: CH3, ch4: CH4, ch5: CH5, ch6: CH6, ch7: CH7, ch8: CH8, core: CORE };
const book = new Map();
for (const pack in PACKS) for (const row of PACKS[pack].split('\n')) { const m = /^(\S+) (\w+)(?: (\w+))? \| (.+?)\s*$/.exec(row); if (m) book.set(`${pack}/${m[1]}`, { key: `${pack}/${m[1]}`, pack, id: m[1], who: m[2], mood: m[3] || '', text: m[4].split(' || ').pop().replace(/'/g, '\u2019') }); }
/** A line by its address, such as 'ch1/a01'. */
export const line = key => book.get(key) || null;
export const lines = () => [...book.values()];
export const group = (pack, letter) => lines().filter(l => l.pack === pack && l.id[0] === letter);

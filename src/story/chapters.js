// The shape of the story: what each chapter is called, who carries it, and what it is made of. Everything here is
// data. A new chapter is a script file, a stage file and one more row.
import { S1, N1 } from './stage/ch1.js';
import { S2, N2 } from './stage/ch2.js';
import { S3, N3 } from './stage/ch3.js';
import { S4, N4 } from './stage/ch4.js';
import { S5, N5 } from './stage/ch5.js';
import { S6, N6 } from './stage/ch6.js';
import { S7, N7 } from './stage/ch7.js';
import { S8, N8 } from './stage/ch8.js';
export const CHAPTERS = [
  { n: 1, name: 'Awakening', hero: 'phantom', place: 'neon', plate: 'wake', scenes: S1, nodes: N1, blurb: 'A quiet stranger on a roof, a city that keeps losing its lights, and a bell nobody else can hear.', recap: 'Phantom and Voltage met on a roof, fought off an Echo with Phantom\u2019s face, and heard six notes in the wires with the last one missing. The Echo called him Aren. He set out for the temple.' },
  { n: 2, name: 'Echoes of the Guardian', hero: 'titan', place: 'temple', plate: 'stairs', scenes: S2, nodes: N2, blurb: 'There is a temple with no bell in it. It has a keeper, a guardian, and something holding up the tea table.', recap: 'Titan told Phantom about Aren, the boy who rang the bell wrong, and kept something back. Somebody struck the bell again. In the confusion Shadow stole the Keynote, and Phantom followed him into the Void.' },
  { n: 3, name: 'Beyond the Shadow', hero: 'shadow', place: 'void', plate: 'knock', scenes: S3, nodes: N3, blurb: 'He lies. He steals. He has never once stayed to explain himself. So follow him home.', recap: 'The Void is not empty. The last 212 of the Hushed sleep there, and Shadow keeps their lanterns lit. If the bell is ever rung true they will be crushed. Phantom let him keep the Keynote.' },
  { n: 4, name: 'A City of Lightning', hero: 'voltage', place: 'well', plate: 'candles', scenes: S4, nodes: N4, blurb: 'Neon City has never been dark. It is always worth asking a clever person what it cost.', recap: 'The Well does not make cold, it takes it, and there is a child\u2019s handprint on the inside. Voltage told her city the truth and turned a third of its lights off. They lit candles. She went north to say sorry.' },
  { n: 5, name: 'The Frozen Memory', hero: 'frost', place: 'ysmere', plate: 'breath', scenes: S5, nodes: N5, blurb: 'In the far north it has been the same morning for nine hundred years. Please walk quietly here.', recap: 'Frost refused the voice that offered to wake her people. With Voltage she saw what the ice remembered: the worlds were crushing each other before the bell rang. It did not break them. It let them go.' },
  { n: 6, name: 'The Burning Truth', hero: 'inferno', place: 'volcano', plate: 'mountain', scenes: S6, nodes: N6, blurb: 'Ninety people, eleven goats, and the worst cook in six worlds, who thinks the mountain is his fault.', recap: 'Inferno was never causing the fire. He was catching it. At the pot, Titan finally said it aloud: he opened the tower door for Aren, and held it shut while the boy\u2019s mother begged.' },
  { n: 7, name: 'Convergence', hero: 'phantom', place: 'temple', plate: 'table', scenes: S7, nodes: N7, blurb: 'Six cups. Five match, and one has a duck on it.', recap: 'All six sat down together, and the storyteller gave herself away: Ilune, the Cantor, Aren\u2019s mother. She is recasting the bell. Phantom is its last note, and when it is finished he stops.' },
  { n: 8, name: 'The Fractured Realm', hero: 'phantom', place: 'meridian', plate: 'city', scenes: S8, nodes: N8, blurb: 'A street with six kinds of weather, four hundred and seven stairs, and supper still warm.', recap: 'Phantom did not fight her. He stayed. The six held the note the bell could not, and Ilune put her ear to the floor and said hello. The worlds are apart, the Hushed are waking, and somewhere another bell has answered.' }
];
export const chapter = n => CHAPTERS[n - 1];

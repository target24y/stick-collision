// Chapter 1 staging. The language is described in docs/STORY_ARCHITECTURE.md; the words are in ../script/ch1.js.
export const S1 = {
  a: `
music theme; amb -; plate city 1500; open 70; wait 50
a01
a02
a03
sfx tear; plate strike 900; white .8; quake 14
a04
plate fall 1100; white .9; sfx collapse; quake 20
a05
music mystery; plate wake 1100; amb rain
a06
black 50
title Chapter One|Awakening; wait 215`,
  b: `
place neon; music phantom; amb rain; cut 160 -20 1.15; prop tent -300 0 1.15; prop tank 520; prop kettle -470
in phantom -250 1 sit; phantom mood shut; open 60; cam 220 -190 -30 1.75; note Neon City|A roof, eleven storeys up. Raining, as usual; wait 90
phantom mood calm; phantom up
b01
cam 80 140 -30 1.25; sfx splash; wait 30
sfx splash; sfx thunder; quake 9; in voltage 470 -1 stagger; voltage mood glad; fx dust 470; phantom stand; wait 26
voltage arms
b02
phantom rest; cam 60 40 -40 1.35
b03
voltage go 190; voltage shrug
b04
phantom away; cam 90 -170 -60 2
b05
voltage think; voltage mood calm; cam 50 20 -46 1.55
b06
phantom shrug
b07
voltage point
b08
phantom rest; phantom face -1
b09
phantom face 1; voltage recoil; voltage mood wide
b10
voltage fists; voltage mood hard; sfx bolt; fx spark voltage -110 #ffe04a; wait 20; black 26`,
  c: `
place neon; music echoes; amb rain; cut 60 -40 1.5; dim .25; in phantom -140 1 stagger; in voltage 90 -1 rest; voltage mood wide; open 30; wait 30
voltage point; phantom rest; voltage face 1
c01
phantom face 1
c02
in echo:phantom 620 -1 stand 3; echo fade 0; echo fade .92 90; cam 110 330 -40 1.35; sfx note 74; wait 100
c03
echo go 480
c04
voltage go -40; phantom go 190; phantom listen; cam 60 330 -60 1.7
c05
echo offer; cam 80 420 -80 2.1
c06
sfx wrong; quake 6; phantom recoil; phantom mood wide; cam 40 230 -80 2.1
c07
voltage hips; cam 50 230 -40 1.4
c08
phantom fists; phantom mood hard; echo fists; wait 26; black 26`,
  d: `
place neon; music mystery; amb rain; cut 80 -40 1.4; prop mast 420; in phantom 60 1 rest; in voltage -130 1 rest; in echo:phantom 210 -1 stagger 3; open 30
echo fade 0 60; fx glow 210 -110; fx shards 210 -110 #ffe2a0; sfx shard; wait 60
voltage go -40; voltage shrug
d01
phantom go 330; phantom reach
d02
voltage go 230; voltage listen; cam 90 330 -60 1.7
d03
phantom listen; phantom mood shut; cam 90 350 -90 2.2
d04
black 40`,
  e: `
place neon; music phantom; amb rain; cut 330 -170 1.5; prop mast 420; prop radio 560; in phantom 330 1 listen; phantom mood shut; in voltage 210 1 rest; open 40; fx glow 420 -390; cam 200 290 -40 1.45; sfx note 62; wait 26
sfx note 69; wait 26
sfx note 67; wait 26
sfx note 65; wait 26
sfx note 72; wait 40
voltage chest; voltage mood soft
e01
phantom rest; phantom mood calm
e02
voltage think; voltage mood calm
e03
phantom face -1; phantom away; cam 100 230 -70 1.9
e04
e05
phantom down; phantom mood sad; cam 60 300 -90 2.3
e06
voltage hips; phantom rest; phantom mood calm; cam 60 270 -40 1.5
e07
phantom proud
e08
voltage offer
e09
phantom offer; wait 12
phantom rest
e10
voltage laugh; voltage mood glad
e11
phantom up; phantom mood soft; cam 120 330 -110 2.2
e12
voltage rest; voltage mood soft; phantom go 1050; cam 330 260 -90 1.2; wait 60
music -; sfx toll; white .3
e13
sting end; black 90; wait 90`
};
/** Playable pieces between the scenes, in order. */
export const N1 = [
  ['scene', 'a'], ['scene', 'b'],
  ['fight', { hero: 'phantom', foe: { id: 'voltage', ai: 0 }, place: 'neon', music: 'voltage', amb: 'rain', goal: 'Let her take her reading', how: 'Get Voltage down to half health. She only wants a closer look.', rule: { type: 'yield', at: .5 }, barks: [['t2', 'f01'], ['t11', 'f02'], ['e80', 'f03'], ['e66', 'f04'], ['end', 'f05']] }],
  ['walk', { hero: 'phantom', place: 'neon', music: 'phantom', amb: 'rain', goal: 'Look around the roof', from: -640, exit: 760, out: 'The mast is singing', items: [['kettle', -470, 'w01', 'kettle'], ['caps', -230, 'w02', 'caps'], ['clock', 40, 'w03', 'seconds'], ['mast', 300, 'w04 w05', 'mast'], ['graffiti', 560, 'w06', 'quiet']], cast: [['tent', -640]] }],
  ['scene', 'c'],
  ['fight', { hero: 'phantom', foe: { id: 'phantom', skin: 3, name: 'Echo', ai: 0 }, place: 'neon', music: 'echoes', amb: 'rain', goal: 'Face the Echo', how: 'It moves the way you do. Beat it.', rule: { type: 'beat' }, barks: [['t3', 'g01'], ['+', 'g02'], ['e75', 'g03'], ['e45', 'g04'], ['+', 'g05']] }],
  ['scene', 'd'],
  ['tune', { hero: 'phantom', place: 'neon', music: 'mystery', amb: 'rain', goal: 'Follow the note down', how: 'Press any attack button as each note reaches the line.', notes: [62, 69, 67, 65, 72], rounds: 2, speed: 1, prop: 'mast' }],
  ['scene', 'e']
];

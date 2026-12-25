// Chapter 8 staging
export const S8 = {
  a: `
music -; amb -; black 1; wait 40
a01
place meridian; music meridian; amb meridian; cut 0 -117 1.05; in phantom -520 1 rest; phantom fade .72; phantom mood soft; open 90; note The Meridian|The street where six worlds met; cam 420 0 -120 1.12
a02
in voltage -640 1 rest; in frost -760 1 stand; in inferno -900 1 rest; in titan -1020 1 stand; in shadow -260 1 idle; shadow fade 0; shadow fade 1 60; voltage mood soft; frost mood soft; titan mood sad; phantom go -40; voltage go -190; frost go -310; inferno go -430; titan go -570; shadow go 210; cam 200 -120 -40 1.3; wait 130
voltage up
a03
frost proud
a04
shadow point; shadow face -1; cam 80 160 -80 1.8
a05
titan go 70; wait 60
titan offer; cam 60 120 -60 1.6
a06
shadow shrug
a07
titan mood soft; shadow mood soft
a08
shadow fade 0 30; titan fade 0 30; sfx vanish; voltage go -330; frost go -440; wait 40
inferno go -170; inferno offer; inferno mood soft; phantom face -1; cam 80 -110 -50 1.6
a09
phantom chest; cam 80 -50 -100 2.2
a10
black 50`,
  b: `
place meridian; music sorrow; amb meridian; cut 200 -40 1.3; prop bell 520 0 1; prop bluedoor 180 0 .9; in cantor 330 -1 stand; cantor mood soft; in phantom -260 1 stagger; phantom fade .66; phantom mood calm; open 60; phantom go 10; cam 160 180 -60 1.5; wait 60
cantor offer
b01
phantom rest; phantom mood sad
b02
cantor go 230; cantor both; cam 60 170 -90 2
b03
phantom chest; cam 60 40 -90 2.2
b04
cantor away; cantor mood sad; cam 60 250 -110 2.3
b05
plate stairs 900
b06
plate -; music -; cantor down; cantor mood shut; sfx knock; cam 60 240 -120 2.4; wait 90
b07
phantom offer; phantom mood soft; cam 60 130 -80 1.9
b08
music sorrow; cantor up; cantor mood sad; plate cantor 2000
b09
b10
plate fall 800
b11
plate -; music finale; cantor go 330; cantor face -1; cantor arms; cantor mood hard; sfx toll; white .6; quake 16; cam 50 240 -70 1.4
b12
black 30`,
  c: `
music -; amb -; plate six 700; white .9; sfx bell 74; open 1; wait 130
place meridian; amb meridian; cut 60 -40 1.5; in cantor 60 1 slump; cantor mood shut; in phantom -110 1 rest; phantom mood soft; plate -; wait 60
c01
cantor go 100; phantom kneel; cam 90 10 -20 1.9
c02
music dawn; plate ear 1700; sfx knock; wait 70
c03
c04
plate -; cam 60 0 -20 2; cantor ear; cantor mood sad
c05
sfx knock; wait 90
cantor mood soft
c06
black 70`,
  d: `
clear; place temple; music dawn; amb temple; cut 40 -40 1.4; prop hook 420 0 1.05; prop table -80; prop shovels 210; in marrow -190 1 sit; in titan 60 -1 sit; marrow mood glad; titan mood soft; open 50; note The Last Temple|A Thursday
d01
d02
d03
titan mood glad
d04
black 30
clear; place neon; amb neon; cut 0 -40 1.5; prop plaque 250; put plaque sorry 1; prop candles -220; in pell -60 1 crossed; in voltage 110 -1 arms; pell mood soft; voltage mood glad; open 30; note Neon City|Sixty percent
d05
voltage point; voltage face 1
d06
black 30
clear; place volcano; amb hearth; cut 0 -40 1.5; prop pot 0; put pot bowls 1; prop goats 460; in tam -130 1 up; in inferno 140 -1 work; tam mood glad; inferno mood soft; open 30; note Cinderfall|Supper
d07
inferno chest; inferno mood soft
d08
black 30
clear; place void; amb void; music hearth; cut 100 -40 1.45; prop l1:lantern -300; prop l2:lantern -60; prop l3:lantern 260; prop l4:lantern 480; in s1:sleeper -200 1 stand; in s2:sleeper 380 -1 sit; in s3:sleeper -380 1 lie; s1 mood soft; s2 mood soft; s3 mood shut; in shadow 60 1 rest; in cantor 240 1 tend; cantor mood soft; shadow mood soft; open 30; note The Between|It has a name again
d09
cam 60 210 -40 1.8
d10
black 40
clear; place ysmere; amb ysmere; music dawn; cut -100 -40 1.4; in halden:baker -320 1 idle; in ansa:bride 340 1 idle; in teo:groom 440 -1 idle; in wren 90 1 kite; prop kite 90 0 .9; in frost -130 1 bow; frost mood soft; open 40; note Ysmere|Eight minutes to noon; wait 20
d11
wren mood wide; wren stand; wren face -1; sfx warm; fx glow 90 -60; frost mood wide; cam 40 0 -10 2; wait 40
d12
frost kneel; frost mood glad; plate kite 700; wait 200
black 70`,
  e: `
clear; place neon; music phantom; amb rain; cut 100 -92 1.1; prop tent -420 0 1.1; prop mast 420; in phantom 20 1 sit; in voltage 180 -1 sit; phantom mood soft; voltage mood glad; open 70; note Neon City|A roof, eleven storeys up. Raining, as usual; cam 260 100 -20 1.7
e01
phantom rest; phantom sit
e02
e03
e04
voltage laugh; voltage sit
e05
phantom mood shut
e06
music -; wait 50
sfx bell 81; phantom mood wide; phantom up; cam 60 60 -80 1.9; wait 40
e07
voltage stand; voltage mood wide
e08
e09
e10
phantom listen; phantom mood calm
e11
plate bells 1900; music theme; sfx toll
e12
wait 160; black 120; wait 60`
};
export const N8 = [
  ['scene', 'a'],
  ['walk', { hero: 'phantom', place: 'meridian', music: 'meridian', amb: 'meridian', goal: 'Walk his street', from: -720, exit: 800, out: 'He is waiting on the stairs', alpha: .72, items: [['stall', -550, 'w01', 'pears'], ['slate', -310, 'w02', 'slate'], ['towerdoor', -70, 'w03', 'post'], ['bluedoor', 190, 'w04', 'supper'], ['flagstone', 420, 'w06', 'floor'], ['steps', 640, 'w05', 'stairs']] }],
  ['fight', { hero: 'phantom', foe: { id: 'phantom', skin: 3, name: 'Aren', ai: 2 }, place: 'meridian', music: 'phantom', amb: 'meridian', goal: 'Meet him', how: 'He knows every move you know. Beat him.', rule: { type: 'beat' }, barks: [['t2', 'f01'], ['+', 'f02'], ['+', 'f03'], ['e58', 'f04'], ['+', 'f05'], ['end', 'f06']] }],
  ['scene', 'b'],
  ['gale', { hero: 'phantom', place: 'meridian', music: 'finale', amb: 'storm', kind: 'bell', goal: 'Walk to the bell', how: 'Move right. Hold guard when the bell strikes. You are not alone in here.', dist: 2300, voices: ['h01', 'h02', 'h03', 'h04', 'h05'], alpha: .6 }],
  ['gale', { hero: 'phantom', place: 'meridian', music: 'finale', amb: 'storm', kind: 'cantor', goal: 'Stay', how: 'Walk to her. Hold guard through what she throws. Do not strike her.', dist: 700, voices: ['s01', 's03', 's05', 's07'], answers: ['s02', 's04', 's06'], alpha: .5 }],
  ['tune', { hero: 'phantom', place: 'meridian', music: 'mystery', amb: 'meridian', goal: 'Let them hold the note', how: 'One last time. Press as each reaches the line, and hold.', notes: [62, 72, 69, 65, 67, 74], rounds: 3, speed: 1, holds: 1, six: 1, open: 't01', calls: ['t02', 't03', 't04', 't05', 't06', 't07'] }],
  ['scene', 'c'], ['scene', 'd'], ['scene', 'e']
];

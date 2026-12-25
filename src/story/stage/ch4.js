// Chapter 4 staging
export const S4 = {
  a: `
place neon; music voltage; amb neon; cut 0 -82 1.05; prop noodles 460; prop ledger -330; in pell -240 -1 work; in voltage 760 -1 stand; voltage run -30 arms; voltage mood glad; open 60; note Neon City|Never been dark. Very proud of it; cam 260 -60 -40 1.3
a01
a02
pell crossed; pell face 1; cam 60 -140 -60 1.7
a03
voltage proud
a04
pell point; pell mood sad
a05
voltage shrug; voltage mood calm
a06
pell away; pell mood soft; cam 80 -190 -90 2.1
a07
pell think; pell face 1; pell mood calm
a08
voltage hips; voltage mood glad; cam 60 -120 -50 1.7
a09
pell shrug
a10
black 40`,
  b: `
place well; music mystery; amb well; cut 200 -40 1.4; in voltage 180 1 proud; in pell 500 1 tend; voltage mood glad; pell mood sad; open 40; wait 20
b01
cam 80 470 -60 1.7
b02
voltage go 380; voltage hips
b03
pell point
b04
plate hand 1300; sfx hushed; voltage mood wide
b05
b06
music sorrow
b07
plate -; music -; sfx collapse; quake 16; white .5; in inferno -760 1 shout; inferno mood fierce; inferno run -160 shout; fx flame -160; cam 50 -60 -40 1.4; wait 50
music inferno
b08
pell hips; pell face -1; voltage face -1
b09
inferno point; cam 60 -110 -80 1.9
b10
voltage go 200; voltage both; voltage mood sad; cam 60 60 -50 1.5
b11
inferno shout
b12
voltage fists; voltage mood hard
b13
inferno fists; sfx flare; fx flame inferno
b14
black 24`,
  c: `
place well; music sorrow; amb well; cut 330 -40 1.5; prop handprint 520 0 .9; in voltage 390 -1 kneel; in inferno 130 1 stagger; in pell 700 -1 rest; voltage mood sad; inferno mood calm; open 50; wait 20
voltage offer
c01
inferno go 240; inferno bow; inferno mood wide; cam 80 330 -80 1.9
c02
voltage slump
c03
inferno kneel; inferno mood soft
c04
pell go 560; pell offer; pell mood soft; cam 60 420 -50 1.5
c05
voltage rest; voltage mood sad
c06
pell chest
c07
black 40
clear; place neon; amb neon; cut -60 -50 1.5; in voltage -60 1 rest; in pell -230 1 rest; in inferno -400 1 crossed; voltage mood calm; pell mood soft; open 40; cam 100 -40 -80 1.8
voltage both
c08
voltage chest; voltage mood sad; cam 80 -40 -110 2.3
c09
sfx power; dim .75; white .2; wait 80
plate candles 1300; music hearth
c10
c11
c12
plate -; dim .35; prop candles 130; voltage rest; voltage mood soft; cam 60 -120 -50 1.5
c13
inferno go -250; inferno offer; prop pot -400 0 .7
c14
voltage bow; voltage mood wide
c15
cam 260 0 -190 1.1; music mystery
c16
sting end; black 90; wait 90`
};
export const N4 = [
  ['scene', 'a'],
  ['walk', { hero: 'voltage', place: 'neon', music: 'voltage', amb: 'neon', goal: 'Find out where the cold is coming from', from: -640, exit: 780, out: 'Down to the Well', items: [['plaque', -460, 'w01', 'plaque'], ['noodles', -170, 'w02', 'noodles'], ['kite', 110, 'w03', 'kites'], ['ledger', 330, 'w04 w05', 'ledger'], ['lift', 580, 'w06', 'well']], cast: [['@pell', 410, -1, 'hips']] }],
  ['fight', { hero: 'voltage', foe: { id: 'voltage', skin: 3, name: 'Echo', ai: 1 }, place: 'well', music: 'echoes', amb: 'well', goal: 'Beat her to the coupler', how: 'The coupler feeds whoever keeps moving. Your energy fills by itself, so use it.', rule: { type: 'beat', charge: 1.1 }, barks: [['t2', 'f01'], ['e75', 'f02'], ['+', 'f03'], ['e45', 'f04'], ['+', 'f05']] }],
  ['tune', { hero: 'voltage', place: 'well', music: 'friends', amb: 'well', goal: 'Catch the storm by hand', how: 'Press any attack button as each spark reaches the line. Hold through the long ones.', notes: [72, 72, 65, 69, 72, 62, 67, 72], rounds: 2, speed: 1.25, holds: 1, prop: 'coil', open: 't01 t02', near: 't03' }],
  ['scene', 'b'],
  ['fight', { hero: 'voltage', foe: { id: 'inferno', ai: 1 }, place: 'well', music: 'inferno', amb: 'well', goal: 'Keep him off the switch', how: 'Win, or hold out for 60 seconds with the pumps still running.', rule: { type: 'last', secs: 60 }, barks: [['t2', 'g01'], ['+', 'g02'], ['e70', 'g03'], ['+', 'g04'], ['end', 'g05']] }],
  ['scene', 'c']
];

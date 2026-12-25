// Chapter 7 staging
export const S7 = {
  a: `
place temple; music friends; amb temple; cut 0 -82 1.05; prop hook 700 0 1.05; prop feast 0; prop chair 430; in marrow -330 1 both; marrow mood soft; in inferno -210 1 rest; in titan -90 1 stand; in frost 60 -1 stand; in voltage 190 -1 arms; in phantom 310 -1 rest; put feast z 1; inferno mood glad; titan mood soft; voltage mood glad; frost mood calm; phantom mood soft; open 70; note The Last Temple|Everyone, for once; cam 240 -80 -40 1.4
a01
cam 80 190 -80 1.9
a02
voltage laugh; frost proud; frost mood soft
a03
inferno bow; cam 80 -120 -60 1.6
a04
frost crossed; cam 60 0 -60 1.6
a05
titan point; cam 100 280 -40 1.5
a06
sfx vanish; in shadow 440 -1 chair; shadow fade 0; shadow fade 1 30; shadow tilt -36; phantom face 1; marrow recoil; marrow mood wide; voltage recoil; fx smoke 440 -80 #7a3ad0; wait 24
a07
a08
marrow rest
a09
shadow stand; shadow tilt 0; shadow offer; prop keynote 380 -30 .7; cam 80 360 -70 1.8
a10
phantom rest; cam 90 260 -50 1.5
a11
frost go 130; frost chest; cam 60 260 -80 1.7
plate table 1700
a12
shadow away; shadow mood calm
a13
frost mood soft
a14
shadow mood soft; shadow down
a15
plate -; titan go 0; titan bow; titan mood sad; music sorrow; cam 90 160 -70 1.7
a16
shadow crossed; shadow mood hard; cam 60 420 -110 2.2
a17
wait 40
shadow shrug; shadow mood calm; music friends
a18
black 40`,
  b: `
place temple; music mystery; amb temple; cut 40 -50 1.4; prop hook 700 0 1.05; in inferno -300 1 crossed; in titan -170 1 stand; in marrow -420 1 rest; in frost 60 1 crossed; in voltage 180 -1 point; in phantom -40 1 think; in shadow 340 -1 idle; inferno mood calm; titan mood calm; frost mood calm; phantom mood calm; open 50
b01
dim .5; sfx hushed; wait 20
b02
inferno fists; inferno mood hard; voltage up; voltage mood wide; frost up; titan up
b03
shadow up; cam 60 330 -100 2
b04
phantom go 250; shadow go 420; voltage go 150; cam 200 40 -200 1.2
b05
frost point; frost mood hard; cam 60 70 -100 2.1
b06
in cantor 640 -1 stand; cantor fade 0; cantor fade 1 110; cantor mood soft; fx glow 640 -160; sfx warm; music reveal; plate cantor 2200
b07
plate -; cam 60 -130 -100 2; titan mood wide; titan face 1; titan down
b08
cam 80 600 -110 2; phantom face 1; voltage face 1; inferno face 1
b09
phantom go 280; phantom reach; phantom mood wide; cam 60 250 -90 2
b10
cantor offer; cantor mood glad; cam 60 610 -120 2.3
b11
phantom rest; phantom mood sad; cam 60 300 -50 1.35
b12
cantor away; cantor mood shut; sfx knock; wait 40
b13
shadow down; shadow mood hard; cam 50 340 -110 2.2
b14
cantor proud; cantor mood hard; cam 50 600 -110 2.1
b15
sfx toll; white .8; quake 18; cantor fade 0 30; music echoes; wait 40; black 30`,
  c: `
place temple; music sorrow; amb temple; cut 0 -40 1.25; prop hook 700 0 1.05; in marrow -420 1 duck; in inferno -260 1 stagger; in titan -120 1 kneel; in frost 30 1 kneel; in voltage 150 1 stagger; in phantom 290 -1 sit; in shadow 440 -1 rest; phantom mood calm; voltage mood wide; inferno mood calm; titan mood calm; frost mood calm; open 60; fx dust -100; fx dust 300
marrow stand
c01
phantom fade .5 60; voltage go 180; voltage tend; sfx hushed; cam 80 240 -40 1.9
c02
phantom chest; phantom sit
c03
frost stand; frost go 90; frost mood sad; cam 60 200 -50 1.6
c04
phantom down; phantom sit; cam 60 300 -60 2.3
c05
inferno shout; inferno mood sad; cam 40 -120 -60 1.6
c06
phantom stand; phantom rest; cam 90 260 -90 1.9
c07
titan stand; titan go -20; titan offer; titan mood sad
c08
phantom shrug; phantom mood soft
c09
shadow point; shadow mood calm; cam 60 420 -90 2
c10
voltage stand; voltage proud; voltage mood glad; cam 80 200 -50 1.5
c11
titan proud; titan mood hard; cam 80 0 -100 2
c12
marrow go 190; marrow offer; cam 70 250 -50 1.7
c13
black 40
plate cantor 1200; open 60; music mystery
c14
sting end; black 90; wait 90`
};
export const N7 = [
  ['scene', 'a'], ['scene', 'b'],
  ['fight', { hero: 'voltage', foe: { id: 'titan', skin: 3, name: 'Echo Warden', ai: 1, hp: .55 }, place: 'temple', music: 'echoes', amb: 'temple', goal: 'Voltage: be on time', how: 'It is slow, and it hurts. Hit and move.', rule: { type: 'beat' }, barks: [['t2', 'f01'], ['e60', 'f02']] }],
  ['fight', { hero: 'frost', foe: { id: 'inferno', skin: 3, name: 'Echo', ai: 1, hp: .55 }, place: 'temple', music: 'echoes', amb: 'temple', goal: 'Frost: protect the table', how: 'Stay calm. It cannot.', rule: { type: 'beat' }, barks: [['t2', 'f03'], ['e60', 'f04']] }],
  ['fight', { hero: 'inferno', foe: { id: 'frost', skin: 3, name: 'Echo', ai: 1, hp: .55 }, place: 'temple', music: 'echoes', amb: 'temple', goal: 'Inferno: hold the steps', how: 'Break its guard. Keep coming.', rule: { type: 'beat' }, barks: [['t2', 'f05'], ['e60', 'f06']] }],
  ['tune', { hero: 'phantom', place: 'temple', music: 'friends', amb: 'temple', goal: 'Hold the temple together', how: 'Six people, six notes. Press as each reaches the line; hold the long ones.', notes: [62, 69, 67, 65, 72, 62, 69, 67, 65, 72], rounds: 2, speed: 1.15, holds: 1, six: 1, prop: 'hook', open: 't01 t02', near: 't03' }],
  ['scene', 'c']
];

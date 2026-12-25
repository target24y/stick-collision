// Chapter 5 staging
export const S5 = {
  a: `
place ysmere; music frost; amb ysmere; cut 0 -103 1.05; in halden:baker -420 1 idle; in ansa:bride 40 1 idle; in teo:groom 150 -1 idle; in wren 480 1 kite; prop kite 480 0 .9; put kite still 1; in frost -760 1 stand; frost mood calm; open 90; note Ysmere|The same morning, for nine hundred years; cam 300 -260 -30 1.3
a01
frost go -530; wait 70
frost bow; frost mood soft
a02
cam 160 60 -40 1.5; frost go -90; wait 90
frost rest
a03
cam 200 420 -60 1.6; frost go 350; wait 110
frost kneel; frost mood soft; cam 80 420 -50 1.9
a04
frost stand; frost face -1; frost mood calm; cam 120 300 -90 2
a05
plate breath 1700; sfx tear; white .5
a06
plate -; sfx rattle; music mystery; quake 5; frost listen; frost face 1; frost mood wide; cam 60 340 -110 2.2
a07
black 50`,
  b: `
place ysmere; music mystery; amb ysmere; cut -60 -50 1.4; prop crack 620; in frost -160 1 stagger; frost mood calm; in echo:frost 330 -1 stand 3; echo fade 0; open 40; echo fade .9 60; wait 50
frost rest; frost mood hard
b01
echo offer; cam 60 240 -80 1.9
b02
frost proud; cam 60 -110 -80 1.9
b03
plate kite 1800; music sorrow
b04
plate -; frost chest; frost mood sad; cam 30 -140 -120 2.4
b05
echo both; cam 60 280 -100 2.1
b06
frost down; frost mood shut; cam 60 -140 -100 2.2
b07
echo down
b08
frost proud; frost mood hard; cam 60 20 -50 1.5
b09
echo rest
b10
echo fade 0 40; fx shards 330 -110; sfx ice; wait 50; black 40`,
  c: `
place ysmere; music frost; amb ysmere; cut 380 -40 1.35; prop crack 700; in wren 200 1 kite; prop kite 200 0 .9; put kite still 1; in halden:baker -330 1 idle; in frost -560 1 rest; frost mood calm; in voltage 690 -1 stagger; voltage mood wide; fx shards 690; open 40; wait 26
voltage go 420; voltage both; voltage mood sad
c01
frost go -40; frost point; frost mood hard; cam 80 180 -50 1.4
c02
voltage bow
c03
frost go 40; frost proud; cam 60 80 -100 2.1
c04
voltage down; cam 60 390 -100 2.2
c05
music echoes; frost fists; frost mood fierce; sfx ice; fx shards 40; white .3; cam 30 200 -40 1.4
c06
voltage fists; black 24`,
  d: `
place ysmere; music sorrow; amb ysmere; cut 60 -40 1.45; in wren 330 1 kite; prop kite 330 0 .9; put kite still 1; in frost -90 1 stagger; frost mood hard; in voltage 170 -1 kneel; voltage mood sad; open 50; wait 20
frost rest
d01
voltage offer; prop handprint 60 0 .42; cam 90 40 -50 1.9
d02
frost chest; frost mood sad; cam 60 -80 -110 2.4
d03
voltage down
d04
gone handprint; frost rest; frost mood calm; voltage rest; cam 60 40 -50 1.5
d05
voltage shrug; voltage mood soft
d06
frost offer
d07
voltage go 60; voltage offer; voltage mood wide
d08
frost down; frost mood shut; cam 80 0 -110 2.3
d09
sfx hushed; white .4; black 50`,
  e: `
place ysmere; music reveal; amb -; plate city 1500; open 60; dim .4; in frost -110 1 reach; in voltage 80 1 rest; frost mood calm; voltage mood wide; cut 0 -70 1.7
e01
quake 6; sfx tear
e02
e03
plate -; voltage chest; cam 60 50 -100 2.1
e04
plate strike 700; sfx toll; wait 20
frost rest; frost mood wide
e05
plate -; music echoes; quake 8; sfx toll; in echo:frost 420 -1 stand 3; echo fade 0; echo fade .92 40; cam 60 160 -40 1.3; frost face 1; voltage face 1; wait 30
e06
frost proud; frost mood hard; cam 60 -60 -90 2
e07
echo fists; cam 60 380 -90 1.9
e08
frost fists; frost mood fierce; wait 20; black 26`,
  i: `
place ysmere; music frost; amb ysmere; cut 80 -40 1.45; in wren 420 1 kite; prop kite 420 0 .9; put kite still 1; in halden:baker -330 1 idle; in frost -20 1 stagger; frost mood shut; in voltage 160 -1 tend; voltage mood sad; open 60; wait 20
i01
frost sit; frost mood calm
i02
voltage sit; voltage mood soft; cam 80 70 0 1.8
i03
frost up; frost sit; frost point; frost mood wide; frost sit; cam 200 290 -10 1.5
i04
put kite x 431; put kite rot .06; sfx warm; fx glow 440 -230; wait 30
i05
plate kite 1000; music dawn; wait 30
i06
plate -; cam 260 210 -20 1.15; music sorrow
i07
sting end; black 90; wait 90`
};
export const N5 = [
  ['scene', 'a'],
  ['walk', { hero: 'frost', place: 'ysmere', music: 'frost', amb: 'ysmere', goal: 'Say good morning to everyone', from: -680, exit: 790, out: 'Something is wrong in the storm', items: [['@baker', -500, 'w01', 'loaf'], ['@bride', -260, 'w02', 'wedding'], ['kite', 0, 'w03', 'wren'], ['@queen', 230, 'w04', 'queen'], ['@guard', 430, 'w06', 'sneeze'], ['crack', 640, 'w05', 'crack']], cast: [['@groom', -180, -1, 'idle'], ['@wren', 0, 1, 'kite']] }],
  ['gale', { hero: 'frost', place: 'ysmere', music: 'mystery', amb: 'storm', kind: 'snow', goal: 'Cross the storm to the crack', how: 'Move right. Hold guard through each gust. One step, and one step.', dist: 1700, open: 'h01' }],
  ['scene', 'b'], ['scene', 'c'],
  ['fight', { hero: 'voltage', foe: { id: 'frost', ai: 1 }, place: 'ysmere', music: 'frost', amb: 'ysmere', goal: 'Do not hit her', how: 'You came to help. Stay standing for 35 seconds. Striking her starts the count again.', rule: { type: 'peace', secs: 35 }, barks: [['t2', 'f01'], ['+', 'f02'], ['t11', 'f03'], ['+', 'f04'], ['t27', 'f05']] }],
  ['scene', 'd'],
  ['tune', { hero: 'frost', place: 'ysmere', music: 'mystery', amb: 'ysmere', goal: 'Ask the ice what it remembers', how: 'Slow and exact. Press as each note reaches the line; hold through the long ones.', notes: [69, 62, 67, 69, 65, 67, 62, 69], rounds: 2, speed: .92, holds: 1 }],
  ['scene', 'e'],
  ['fight', { hero: 'frost', foe: { id: 'frost', skin: 3, name: 'Echo', ai: 1 }, place: 'ysmere', music: 'echoes', amb: 'ysmere', goal: 'Hold the breath a little longer', how: 'Your strength drains while you hold Ysmere. Win before it runs out; every hit gives some back.', rule: { type: 'breath', drain: .035, label: 'Breath' }, barks: [['t2', 'g01'], ['+', 'g02'], ['e60', 'g03'], ['+', 'g04']] }],
  ['scene', 'i']
];

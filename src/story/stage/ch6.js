// Chapter 6 staging
export const S6 = {
  a: `
place volcano; music hearth; amb hearth; cut -60 -86 1.1; prop pot 60; prop goats -560; prop list 520; in inferno -60 1 work; in tam 170 -1 rest; tam mood wide; inferno mood glad; open 70; note Cinderfall|Ninety people, eleven goats, one cook; cam 260 40 -30 1.6
a01
a02
tam up
a03
inferno offer; inferno mood calm
a04
wait 30
tam down
a05
inferno arms; inferno mood glad
a06
sfx quake; quake 10; music mystery; tam mood wide; tam face -1; wait 30
a07
inferno kneel; inferno mood soft; cam 80 60 -30 2
a08
tam go -470; wait 40
in titan 760 -1 rest; in phantom 1010 -1 rest; titan mood calm; phantom mood calm; titan go 280; phantom go 480; inferno stand; inferno face 1; inferno mood calm; cam 140 200 -50 1.4; wait 90
a09
inferno crossed; inferno mood hard
a10
phantom listen; cam 60 440 -90 2
a11
music inferno; inferno shout; inferno mood fierce; fx flame inferno; sfx flare; cam 40 0 -90 2
a12
titan fists; titan go 240; black 30`,
  b: `
place volcano; music reveal; amb hearth; cut 100 -40 1.4; in inferno 160 -1 hold; inferno mood hard; in phantom -430 1 rest; phantom go -100 reach; in titan -330 1 rest; titan mood calm; open 30; quake 10; sfx quake; fx flame 160; wait 40
b01
inferno shout; fx flame inferno
b02
plate mountain 1900
b03
plate -; inferno stagger; inferno mood wide; cam 60 130 -110 2.3
b04
phantom offer; phantom mood soft; cam 60 -80 -90 2.1
b05
inferno down; inferno mood sad; cam 60 130 -110 2.3
b06
titan go -270; titan offer; cam 60 20 -50 1.4
b07
music echoes; sfx toll; in echo:inferno 560 -1 stand 3; echo fade 0; echo fade .92 40; inferno face 1; inferno fists; inferno mood fierce; cam 40 280 -50 1.4; wait 50; black 26`,
  c: `
place volcano; music hearth; amb hearth; cut -120 -60 1.5; dim .3; prop pot 0; put pot bowls 1; prop goats -620; in inferno -150 1 slump; inferno mood soft; in tam -270 1 rest; tam mood calm; in titan 210 -1 sit; in phantom 420 -1 rest; titan mood sad; phantom mood calm; open 60; wait 20
c01
inferno offer; inferno sit
c02
tam go -560; cam 100 260 -40 1.7
c03
phantom sit; phantom mood hard; cam 80 400 -40 2.1
c04
music sorrow; titan mood shut; titan down; titan sit; cam 60 220 -50 2.1
c05
sfx knock; wait 60
c06
plate door 1900
c07
plate strike 700; sfx wrong
c08
plate -; cam 30 210 -60 2.3; titan mood shut
c09
phantom up; phantom stand; phantom mood sad; cam 60 410 -100 2.1
c10
titan mood sad; cam 60 230 -60 2.2
c11
phantom away
c12
titan mood shut
c13
wait 50
music hearth; inferno stand; inferno go 40; inferno mood calm; cam 80 230 -40 1.45
c14
phantom face 1
c15
inferno both; inferno mood hard
c16
phantom sit; phantom face -1; phantom mood calm; sfx pot; wait 50
phantom mood wide
c17
titan mood soft
c18
inferno laugh; inferno mood glad; phantom mood soft
c19
cam 300 120 -160 1.1; music sorrow
c20
sting end; black 90; wait 90`
};
export const N6 = [
  ['scene', 'a'],
  ['fight', { hero: 'inferno', foe: { id: 'titan', ai: 1 }, place: 'volcano', music: 'inferno', amb: 'volcano', goal: 'Make him move', how: 'You burn hotter the longer it lasts: your blows grow stronger, and so do his. Finish it.', rule: { type: 'rage' }, barks: [['t2', 'f01'], ['+', 'f02'], ['e72', 'f03'], ['+', 'f04'], ['e42', 'f05']] }],
  ['walk', { hero: 'inferno', place: 'volcano', music: 'hearth', amb: 'hearth', goal: 'Get everyone to the shelter', from: -660, exit: 780, out: 'The mountain is waking', items: [['shed', -480, 'w01', 'houses'], ['list', -230, 'w02', 'list'], ['drawing', -10, 'w03 w04', 'drawing'], ['pot', 240, 'w05', 'stew'], ['handwall', 540, 'w06', 'hands']], cast: [['goats', -650], ['@tam', 90, -1, 'up'], ['@villager', 380, 1, 'work']] }],
  ['gale', { hero: 'inferno', place: 'volcano', music: 'inferno', amb: 'volcano', kind: 'fire', still: 1, goal: 'Stand between them and it', how: 'Hold guard to take each surge. Let go in between to breathe out.', beats: 10, open: 'h01 h02 h03', cast: [['handwall', -330], ['@tam', -250, 1, 'recoil'], ['@villager', -390, 1, 'duck']] }],
  ['scene', 'b'],
  ['tune', { hero: 'inferno', place: 'volcano', music: 'friends', amb: 'volcano', goal: 'Breathe in with the mountain', how: 'Press as each breath reaches the line, and hold the long ones. Do not push.', notes: [65, 65, 62, 65, 69, 65, 67, 65], rounds: 2, speed: 1.05, holds: 1 }],
  ['fight', { hero: 'inferno', foe: { id: 'inferno', skin: 3, name: 'Echo', ai: 1 }, place: 'volcano', music: 'echoes', amb: 'volcano', goal: 'Get up anyway', how: 'If you fall, you get up once.', rule: { type: 'beat', again: 1 }, barks: [['t2', 'g01'], ['+', 'g02'], ['e60', 'g03'], ['+', 'g04']] }],
  ['scene', 'c']
];

// Chapter 2 staging
export const S2 = {
  a: `
place temple; music titan; amb temple; cut -240 -68 1.15; prop hook 330 0 1.1; prop table 40; in titan -300 1 sweep; in marrow 170 -1 hips; marrow mood calm; titan mood calm; open 70; note The Last Temple|Three days' walk from Neon City; cam 300 -120 -40 1.35
a01
marrow point
a02
titan rest; cam 80 -250 -80 1.8
a03
marrow go -60; cam 80 -160 -46 1.45
a04
titan sweep
a05
marrow go 100; marrow offer; cam 80 60 -50 1.6
a06
titan go -130; titan offer; titan mood soft
a07
marrow think; marrow face 1; cam 90 240 -30 1.3
a08
in phantom 860 -1 rest; phantom mood calm; phantom go 420; wait 60
phantom rest
a09
marrow laugh; marrow mood glad
a10
marrow go -330 rest 1; marrow mood wide; titan go 60; titan rest; cam 120 230 -80 1.8
a11
phantom chest
a12
titan down; titan mood shut; cam 60 110 -110 2.3
a13
wait 20
a14
titan proud; titan mood hard; cam 80 230 -40 1.35
a15
phantom fists; titan fists; wait 24; black 30`,
  b: `
place temple; music mystery; amb temple; cut 60 -50 1.5; prop hook 330 0 1.1; prop table -330; in titan 180 -1 rest; in phantom -60 1 stagger; in marrow -430 1 rest; titan mood calm; open 40; wait 20
b01
titan rest; phantom rest
b02
phantom chest; cam 80 0 -80 1.9
b03
plate stairs 1200
b04
b05
plate -; titan down; titan mood sad; cam 80 180 -100 2
b06
b07
titan mood shut; cam 60 180 -120 2.4
b08
phantom fists; phantom mood sad; cam 60 60 -50 1.6
b09
titan away
b10
phantom reach
b11
titan mood sad; titan down
b12
sfx rattle; quake 5; marrow go -200; marrow point; marrow mood wide; cam 60 220 -90 1.5
b13
titan fists; titan mood hard; sfx toll; white .6; quake 16; fx rocks 330 -320; wait 50; black 24`,
  c: `
place temple; music mystery; amb temple; cut -100 -40 1.4; prop hook 330 0 1.1; prop table -200 0 1; put table bare 1; in marrow -330 1 kneel; in titan 60 -1 hold; in phantom 200 -1 kneel; titan mood shut; open 50; fx dust -100; fx dust 200; wait 40
marrow stand; titan rest; titan mood calm; phantom rest
c01
titan up
c02
marrow go -260; marrow bow; cam 60 -200 -60 1.8
c03
music shadow; in shadow 560 -1 idle; shadow fade 0; shadow fade 1 40; prop keynote 520 -30 .8; sfx vanish; cam 40 420 -60 1.6; wait 40
c04
titan face 1; titan shout; titan mood fierce; phantom fists; phantom face 1; cam 60 260 -40 1.3
c05
shadow bow
c06
phantom go 280
c07
shadow point; shadow mood calm; cam 80 460 -90 2.1
c08
titan offer; titan mood sad; cam 60 230 -50 1.45
c09
shadow face -1; cam 80 520 -100 2.3
c10
shadow fade 0 24; gone keynote; sfx vanish; fx smoke 560 -100 #7a3ad0; cam 50 340 -40 1.4; wait 40
phantom go 430; phantom mood wide
c11
titan down
c12
phantom face -1; phantom rest; phantom mood calm
c13
prop lantern 150; put lantern c #ffb45a; titan go 170; titan offer; titan mood soft; phantom go 300; cam 80 250 -70 1.8
c14
phantom offer; gone lantern; wait 20
phantom go 900; phantom fade .0 90; titan down; cam 300 120 -120 1.15; music sorrow
c15
sting end; black 90; wait 90`
};
export const N2 = [
  ['scene', 'a'],
  ['walk', { hero: 'titan', place: 'temple', music: 'titan', amb: 'temple', goal: 'Walk the yard once more', from: -640, exit: 780, out: 'The visitor is waiting', items: [['notches', -430, 'w02', 'notches'], ['table', -160, 'w03', 'keynote'], ['wreath', 70, 'w04 w05', 'wreath'], ['seat', 290, 'w06', 'seat'], ['hook', 540, 'w01', 'hook']], cast: [['@marrow', -20, 1, 'rest']] }],
  ['fight', { hero: 'phantom', foe: { id: 'titan', ai: 0 }, place: 'temple', music: 'titan', amb: 'temple', goal: 'Move the Warden one step', how: 'Land a combo of five hits, or bring him to half health.', rule: { type: 'yield', at: .5, combo: 5 }, barks: [['t2', 'f01'], ['+', 'f02'], ['e78', 'f03'], ['+', 'f04'], ['e60', 'f05']] }],
  ['scene', 'b'],
  ['fight', { hero: 'titan', foe: { id: 'titan', skin: 3, name: 'Echo Warden', ai: 0, hp: .5 }, place: 'temple', music: 'echoes', amb: 'temple', goal: 'Hold the gate', how: 'Two Echo Wardens, one after the other. Your health carries over.', rule: { type: 'waves', n: 2 }, barks: [['t2', 'g01'], ['+', 'g02'], ['w2', 'g03'], ['+', 'g04']] }],
  ['gale', { hero: 'titan', place: 'temple', music: 'echoes', amb: 'temple', kind: 'roof', still: 1, goal: 'Hold up the roof', how: 'Hold guard when a beam comes down. Let go between them to get your strength back.', beats: 9, open: 'h01 h02', near: 'h03', cast: [['@marrow', -250, 1, 'duck'], ['table', -250]] }],
  ['scene', 'c']
];

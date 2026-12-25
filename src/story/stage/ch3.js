// Chapter 3 staging
export const S3 = {
  a: `
place void; music shadow; amb void; cut 500 -75 1.1; dim .2; in shadow 520 -1 away; open 80; note The Void|Empty. Everyone knows that; cam 320 440 -70 1.5
a01
shadow face -1; cam 60 470 -100 2.1
a02
a03
cam 160 200 -90 1.25
a04
shadow go 180
a05
prop l1:lantern -260; prop l2:lantern 0; prop l3:lantern 330; prop l4:lantern -520; in s1:sleeper -330 1 lie; in s2:sleeper -90 1 curl; in s3:sleeper 260 -1 lie; in s4:sleeper -590 1 lie; s1 mood shut; s2 mood shut; s3 mood shut; s4 mood shut; s1 fade 0; s2 fade 0; s3 fade 0; s4 fade 0; s1 fade 1 80; s2 fade 1 100; s3 fade 1 120; s4 fade 1 140; sfx warm; dim 0; music hearth; cam 220 -60 -40 1.25; wait 130
shadow both; prop bundle 230
a06
black 40`,
  b: `
place void; music shadow; amb void; cut -100 -40 1.4; prop l1:lantern -420; prop l2:lantern 330; in s1:sleeper -480 1 lie; in s2:sleeper 420 -1 curl; s1 mood shut; s2 mood shut; in shadow 170 1 tend; prop bundle 120; in phantom -520 1 rest; phantom go -110; open 40; wait 60
phantom point; phantom mood hard
b01
shadow face -1; shadow rest; shadow mood wide; cam 60 60 -60 1.7
b02
phantom fists
b03
shadow shrug; shadow mood calm
b04
shadow down; cam 80 150 -100 2.2
b05
shadow fists; phantom fists; cam 30 20 -40 1.4; wait 26; black 26`,
  c: `
place void; music hearth; amb void; cut 0 -40 1.45; prop l1:lantern -420; prop l2:lantern 330; prop l3:lantern -90; in s1:sleeper -480 1 lie; in s2:sleeper 420 -1 curl; in s3:sleeper -190 1 lie; s1 mood shut; s2 mood shut; s3 mood shut; in shadow 190 -1 rest; in phantom -20 1 stagger; phantom mood calm; open 40; wait 24
c01
shadow laugh
c02
phantom face -1; phantom listen; cam 90 -120 -40 1.6
c03
shadow down; shadow mood soft; cam 90 170 -90 2
c04
phantom rest; phantom face 1; cam 60 60 -50 1.6
c05
shadow away
c06
phantom chest; phantom mood soft
c07
plate knock 2000; music sorrow
c08
c09
sfx knock; wait 70
c10
plate -; shadow rest; shadow mood hard; cam 60 150 -110 2.4
c11
phantom down; phantom mood sad; cam 60 -10 -100 2.3
c12
shadow both; shadow mood sad; cam 90 80 -50 1.6
c13
phantom rest
c14
shadow point; shadow mood hard
c15
sfx toll; quake 6; shadow listen; shadow face 1; shadow mood wide; cam 40 230 -50 1.5
c16
music echoes; phantom go 60; phantom mood hard
c17
shadow fists; shadow mood fierce; in e1:phantom 760 -1 stand 3; e1 go 540; phantom fists
c18
black 26`,
  d: `
place void; music hearth; amb void; cut 260 -30 1.5; prop l1:lantern -200; prop l2:lantern 90; prop l3:lantern 350; in s1:sleeper -260 1 lie; in s2:sleeper 40 1 curl; in s3:sleeper 290 -1 lie; s1 mood shut; s2 mood shut; s3 mood shut; in shadow 200 1 tend; in phantom -80 1 kneel; prop bundle -10; open 60; wait 30
d01
shadow rest; phantom rest; cam 80 60 -50 1.6
d02
shadow face -1; shadow mood wide
d03
phantom face -1; phantom mood soft
d04
shadow think; shadow mood calm; cam 80 160 -90 2
d05
phantom rest; phantom face 1; phantom mood calm; cam 60 50 -50 1.6
d06
shadow point
d07
phantom go -330; wait 40
phantom face 1; cam 60 -120 -40 1.5
d08
shadow down; shadow mood sad; cam 80 190 -110 2.4
d09
phantom go -900; phantom fade 0 80; music shadow; cam 200 200 -100 1.5; wait 80
shadow up; shadow mood calm
d10
shadow face -1; cam 120 200 -130 2.4
d11
sfx warm; cam 260 0 -60 1.15
d12
sting end; black 90; wait 90`
};
export const N3 = [
  ['scene', 'a'],
  ['walk', { hero: 'shadow', place: 'void', music: 'hearth', amb: 'void', goal: 'Say good night to everyone', from: -660, exit: 780, out: 'Somebody is following you', items: [['lantern', -470, 'w01', 'oriel'], ['lantern:l2', -230, 'w02', 'hushed'], ['lantern:l3', 0, 'w03', 'sefa'], ['palms', 240, 'w04', 'palms'], ['bed', 450, 'w05', 'bed'], ['bundle', 620, 'w06', 'cloak']], cast: [['@sleeper', -540, 1, 'lie'], ['@sleeper', -310, 1, 'curl'], ['@sleeper', -80, 1, 'lie']] }],
  ['scene', 'b'],
  ['fight', { hero: 'shadow', foe: { id: 'phantom', ai: 1 }, place: 'void', music: 'shadow', amb: 'void', goal: 'Do not hurt him, and do not make a sound', how: 'Last 40 seconds. Every blow you land makes noise, and so does being thrown. Fill the noise meter and they wake.', rule: { type: 'quiet', secs: 40 }, barks: [['t2', 'f01'], ['+', 'f02'], ['t14', 'f03'], ['+', 'f04'], ['noise', 'f05']] }],
  ['scene', 'c'],
  ['fight', { hero: 'shadow', foe: { id: 'phantom', skin: 3, name: 'Echo', ai: 1, hp: .45 }, foes: ['phantom', 'voltage', 'titan'], place: 'void', music: 'echoes', amb: 'void', goal: 'Keep them away from the sleepers', how: 'Three Echoes. The sleepers\u2019 lanterns dim while you leave an Echo alone, so keep hitting it.', rule: { type: 'guard', n: 3, label: 'Lanterns' }, barks: [['t2', 'g01'], ['w2', 'g02'], ['+', 'g03'], ['w3', 'g04'], ['+', 'g05']] }],
  ['gale', { hero: 'shadow', place: 'void', music: 'echoes', amb: 'void', kind: 'void', goal: 'Carry them out', how: 'Move right. Hold guard when the dark comes through, or it pushes you back.', dist: 1500, open: 'h01 h02', near: 'h03', cast: [['lantern', -700], ['lantern:l2', -200], ['lantern:l3', 300]] }],
  ['scene', 'd']
];

"""The score. python tools/audio/music.py <vsco folder> [track ...]

The Last Note: six pitches, one for each Current. Weight D, Ember F, Hush G, Still A, Spark C, Drift D above.
Together they make one chord. The bell plays five of them and stops, so the ear is left waiting for the D.
Every hero's theme starts on their own note, and only the last cue of the story lets the tune finish."""
import sys, os, json, subprocess, hashlib, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *
V = sys.argv[1]; ONLY = sys.argv[2:]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); FF = os.environ['FFMPEG']; LAB = os.environ.get('VOICE_LAB', f'{ROOT}/audio-lab') + '/music'; os.makedirs(LAB, exist_ok=True)
SETS = dict(vln=('Strings/Violin_Section/susVib', '*.wav', 1), trem=('Strings/Violin_Section/Trem', '*.wav', .8), spic=('Strings/Violin_Section/Spic', '*v2*.wav', .95), spiq=('Strings/Violin_Section/Spic', '*v1*.wav', .7), cel=('Strings/Cello_Section/susvib', '*.wav', 1), csp=('Strings/Cello_Section/spic', '*.wav', 1), bass=('Strings/Solo_Contrabass/SusVib', '*.wav', 1), solo=('Strings/Solo_Violin/Arco_Vib', '*.wav', .8), harp=('Strings/Harp', '*.wav', .9), horn=('Brass/F_Horn/sus', '*v2*.wav', .8), hornf=('Brass/F_Horn/sus', '*v3*.wav', .9), tbn=('Brass/Tenor_Trombone/sus', '*.wav', .8), pno=('Keys/Upright_Nr1', '*mf*.wav', 1), pnq=('Keys/Upright_Nr1', '*pp*.wav', .8), glk=('Percussion/Glock', '*.wav', .5), fl=('Woodwinds/Flute/susvib', '*.wav', .8), ob=('Woodwinds/Oboe/Vib', '*.wav', .65))
class Band:
    def __getattr__(s, k):
        c = f'{LAB}/{k}.pkl'
        if os.path.exists(c): i = pickle.load(open(c, 'rb'))
        else:
            f, p, g = SETS[k]; i = Inst(f'{V}/{f}', p, g)
            if k in ('horn', 'hornf'): i.z += [z for z in Inst(f"{V}/{SETS['tbn'][0]}", '*.wav').z if z[1] > 61]  # the horn recordings stop at middle C; soft trombone carries on upward
            pickle.dump(i, open(c, 'wb'))
        setattr(s, k, i); return i
B = Band(); HITS = {}
def hit(name, gain=.5):
    if name not in HITS: x = read(f'{V}/Percussion/{name}.wav'); HITS[name] = x / (np.abs(x).max() + 1e-6)
    return HITS[name] * gain
def drum(s, beats, v=1, big=False, pan=0):
    for i, b in enumerate(beats): b, q = b if isinstance(b, tuple) else (b, 1); s.put(hit(f'BDrumNewhit_v{7 if big and q > .8 else 4 if q > .6 else 2}_rr{i % 2 + 1}_Sum', .5 * v * q), b, pan, .3)
def grid(bars, step, hits): return [(i * step + (h[0] if isinstance(h, tuple) else h), h[1] if isinstance(h, tuple) else 1) for i in bars for h in hits]
def timp(s, beats, v=1, soft=False):
    for b, n in beats: s.put(hit(f'Timpani/Timpani{n}_Hit_v{1 if soft else 3}_rr1_Sum', .42 * v), b, .15, .4)
def cym(s, beat, kind='crash1_mf_rr1', v=.25): s.put(hit(('cymbal-' if kind[0] == 'c' else 'susCymb1-') + kind, v), beat, -.2, .4)
def swell(s, beat_end, v=.2, kind='Median'):
    x = hit(f'susCymb1-cresc-{kind}_v1', v); pk = np.argmax(np.convolve(np.abs(x).max(1), np.ones(4000) / 4000, 'same')) / SR; s.put(x, beat_end - pk / s.b, .1, .4)
D3, F3, G3, A3, C4, D4, E4, F4, G4, A4, Bb4, C5, D5, E5, F5, G5, A5 = 50, 53, 55, 57, 60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81
# the motif, in beats: Weight, Still, Hush, Ember, Spark ... and Drift, which is missing
def motif(at, k=1, end=False, up=0): L = [(at, D4 + up, 1.5 * k), (at + 1.5 * k, A4 + up, 1.5 * k), (at + 3 * k, G4 + up, 1 * k), (at + 4 * k, F4 + up, 2 * k), (at + 6 * k, C5 + up, 2 * k)]; return L + ([(at + 8 * k, D5 + up, 4 * k)] if end else [])
def chords(s, prog, beats, fn):
    for i, c in enumerate(prog): fn(i * beats, c)
def lay(s, inst, prog, beats, v=1, pan=0, att=.35, rel=.6, start=0): 
    for i, c in enumerate(prog):
        if c: s.play(inst, [(start + i * beats, c, beats)], v, pan, .5, att, rel)
def ost(s, inst, prog, beats, pat, step, v=1, pan=0, start=0, acc=4, wet=.25):
    """A repeating figure through a progression: pat indexes into each chord, None rests."""
    for i, c in enumerate(prog):
        for j in range(int(round(beats / step))):
            q = pat[j % len(pat)]
            if q is not None and c: m = c[q % len(c)] + 12 * (q // len(c)); s.play(inst, [(start + i * beats + j * step, m, step * 1.6, 1 if j % acc == 0 else .72)], v, pan, wet, 0, .12)
def bassline(s, roots, beats, v=1, inst='bass', start=0):
    for i, r in enumerate(roots): s.play(getattr(B, inst), [(start + i * beats, r, beats)], v, 0, .25, .06, .4)

T = {}
def track(f): T[f.__name__] = f; return f
Dm, Bb, F, C, Gm, Am, A7, Eb = (50, 57, 62, 65), (46, 53, 62, 65), (53, 60, 65, 69), (48, 55, 64, 67), (43, 55, 62, 70), (45, 57, 60, 64), (45, 55, 61, 64), (51, 58, 63, 67)

@track
def theme():  # title and menu: the motif asked by a piano, answered by horns, never finished
    s = Song(84, 4, 24); P1 = [Dm, Bb, F, C]; P2 = [Dm, Bb, Gm, A7]
    ost(s, B.pnq, P1 + P2, 4, [0, 1, 2, 3, 2, 1, 2, 3], .5, .75, -.15, acc=8, wet=.5); s.play(B.pno, motif(0, up=12) + motif(16, up=12), .55, .1, .6)
    for at in (0, 16): lay(s, B.cel, [(38,), (46,), (41,), (36,)], 4, .5, .25, start=at)
    P = P1 + P2 + P1 + P2; lay(s, B.vln, [(62, 69), (62, 65), (65, 69), (64, 67), (62, 69), (65, 70), (62, 67), (61, 64)] + [(74, 77), (74, 77), (72, 77), (72, 76), (74, 77), (74, 77), (74, 79), (73, 76)], 4, .5, -.35, start=32)
    ost(s, B.csp, P, 4, [0, 0, 1, 0, 2, 0, 1, 0], .5, .85, .3, start=32); ost(s, B.spic, P[8:], 4, [2, 3, 2, 1, 3, 2, 1, 2], .5, .45, -.4, start=64)
    s.play(B.horn, motif(32) + motif(48), .95, -.1, .5, .05, .4); s.play(B.hornf, motif(64) + motif(80), .9, -.1, .5, .04, .4); s.play(B.tbn, motif(64, up=-12) + motif(80, up=-12), .55, .2, .4, .05, .4); s.play(B.glk, motif(64, up=24) + motif(80, up=24), .35, .3, .7)
    bassline(s, [38, 34, 41, 36, 38, 34, 43, 45] * 2, 4, .75, start=32)
    drum(s, grid(range(8, 16), 4, (0, (2.5, .6), (3, .7))), .7); drum(s, grid(range(16, 24), 4, (0, (1.5, .6), (2, .8), (3, .7), (3.5, .6))), .95, True)
    for i in range(8): s.put(pad(P[i + 8][0], 4 * s.b, .5, 700), 64 + i * 4, 0, .3)
    for i in range(16): s.put(hat(.7), 64 + i * 2 + 1, .3, .1)
    swell(s, 32, .16); swell(s, 64, .28, 'Long'); cym(s, 64, v=.3); cym(s, 80, v=.2); return s
@track
def phantom():  # rain, a piano that waits, one violin
    s = Song(70, 4, 16); P = [Dm, (48, 55, 62, 64), Bb, F, Gm, Dm, Bb, (45, 52, 57, 62)] * 2
    for i, c in enumerate(P): b = i * 4; s.play(B.pnq, [(b, c[0], 4), (b + .5, c[2], 3), (b + 1.5, c[3], 2), (b + 2.75, c[1] + 12, 1.2, .8)], .85, -.1, .65)
    s.play(B.pno, [(6, 81, 2, .6), (14, 77, 2, .5), (22, 79, 1, .5), (23, 81, 1, .5), (30, 74, 2, .6)], .7, .15, .75)
    s.play(B.solo, [(32, D5, 3), (35, F5, 1), (36, E5, 2.5), (38.5, C5, 1.5), (40, D5, 3), (43, A4, 1), (44, C5, 4), (48, Bb4, 2), (50, D5, 2), (52, A4, 3), (55, C5, 1), (56, D5, 3.4), (59.5, F5, .5), (60, E5, 4)], .8, .2, .7, .12, .45, .98)
    lay(s, B.cel, [(38,), (36,), (34,), (41,), (43,), (38,), (34,), (45,)], 4, .5, .3, start=32); [s.put(voice(m, 7 * s.b, .28), b, 0, .8) for b, m in ((0, 62), (16, 65), (32, 69), (48, 67))]
    for b in range(0, 64, 8): s.put(hit('susCymb1-hit_mp_rr1', .05), b + 3, .4, .8)
    return s
@track
def titan():  # a slow procession of low brass
    s = Song(63, 4, 12); P = [(38, 45, 53), (34, 46, 53), (41, 48, 57), (36, 48, 55), (43, 50, 58), (38, 50, 57)] * 2; lay(s, B.tbn, P, 4, .62, .15, .15, .5); lay(s, B.cel, [(c[1],) for c in P], 4, .6, .3); bassline(s, [38, 34, 41, 36, 31, 38] * 2, 4, .7)
    s.play(B.horn, [(0, D4, 2), (2, F4, 1), (3, G4, 1), (4, A4, 3), (7, F4, 1), (8, C5, 2), (10, A4, 2), (12, G4, 4), (16, Bb4, 2), (18, A4, 1), (19, G4, 1), (20, A4, 4)], .95, -.15, .5, .06, .45); s.play(B.vln, [(24, D5, 2), (26, F5, 1), (27, G5, 1), (28, A5, 3), (31, F5, 1), (32, G5, 2), (34, F5, 2), (36, E5, 4), (40, F5, 2), (42, D5, 1), (43, E5, 1), (44, D5, 4)], .6, -.35, .5, .2, .5); s.play(B.horn, [(24, A3, 4), (28, 58, 4), (32, 60, 4), (36, 55, 4), (40, 58, 4), (44, 57, 4)], .6, .1, .5, .1, .4)
    timp(s, [(b, 1) for b in range(0, 48, 8)] + [(b + 6, 2) for b in range(0, 48, 8)] + [(b + 7, 2) for b in range(0, 48, 8)], .6, True); drum(s, [b for b in range(0, 48, 4)], .5); s.put(hit('gongHit_p', .3), 0, 0, .7); swell(s, 24, .14); return s
@track
def shadow():  # a waltz for someone who has not been invited
    s = Song(108, 3, 32); R = [43, 43, 39, 38, 43, 41, 39, 38] * 4; H = [(58, 62), (58, 62), (55, 63), (57, 60), (58, 62), (57, 60), (55, 63), (54, 60)] * 4
    for i in range(32): b = i * 3; s.play(B.csp, [(b, R[i], 1)], .95, .25, .3); s.play(B.harp, [(b + 1, H[i], 1.2, .8), (b + 2, H[i], 1.2, .6)], .55, -.3, .5)
    mel = [(0, 67, 2), (2, 70, 1), (3, 69, 2), (5, 66, 1), (6, 67, 3), (9, 62, 3), (12, 70, 2), (14, 74, 1), (15, 72, 1.5), (16.5, 69, 1.5), (18, 67, 3), (21, 66, 3)]
    s.play(B.solo, [(24 + b, m, d) for b, m, d in mel], .8, .15, .55, .06, .3); s.play(B.ob, [(48 + b, m, d) for b, m, d in mel], .55, .3, .6, .05, .3); s.play(B.cel, [(72 + b, m - 12, d) for b, m, d in mel], .8, .2, .5, .06, .3); s.play(B.spiq, [(72 + b + j * .5, H[(24 + i) % 32][j % 2] + 12, .4, .7) for i in range(8) for b in [i * 3] for j in range(6)], .4, -.4, .4)
    [s.put(voice(m, 11 * s.b, .22, (400, 800, 2300)), b, 0, .8) for b, m in ((0, 55), (24, 58), (48, 55), (72, 62))]; [s.put(hit('susCymb1-bow-1', .1), b, .4, .8) for b in (10, 58)]; [s.put(hit('vibraring_v1_rr1', .08), b, -.4, .8) for b in (22, 46, 70, 94)]; return s
@track
def voltage():  # a machine shop in a very good mood
    s = Song(132, 4, 28); P = [(50, 57, 62, 66), (55, 59, 62, 67), (47, 54, 59, 62), (45, 52, 57, 61)] * 7; ar = [0, 2, 1, 3, 2, 4, 3, 5]
    for i, c in enumerate(P):
        b = i * 4
        for j in range(16):
            if i >= 4 or j % 2 == 0: q = ar[j % 8]; s.put(pulse(c[q % 4] + 12 * (q // 4) + 12, .16, .5 if j % 4 == 0 else .34, 1500 + 1200 * np.sin(i * .4) ** 2), b + j * .25, .35 * np.sin(j * 1.3), .25)
        s.put(sub(c[0] - 12, 1.2 * s.b, .8), b); s.put(sub(c[0] - 12, .6 * s.b, .6), b + 1.5); s.put(sub(c[0], .6 * s.b, .5), b + 2.75)
        if i >= 4: [s.put(kick(.8), b + q) for q in (0, 1, 2, 3)]; [s.put(snap(.55), b + q, .1, .2) for q in (1, 3)]; [s.put(hat(.8 if q % 2 else .5), b + q * .5, .35, .1) for q in range(8)]
    m = [(0, 81, .75), (.75, 78, .75), (1.5, 74, .5), (2, 76, 1), (3, 78, 1), (4, 79, .75), (4.75, 78, .75), (5.5, 74, .5), (6, 71, 2), (8, 74, .75), (8.75, 76, .75), (9.5, 78, .5), (10, 81, 1), (11, 78, 1), (12, 76, 3), (15, 73, 1)]
    for at, inst, v, u in ((32, B.glk, .5, 0), (48, B.glk, .45, 0), (48, B.spic, .8, 0), (80, B.vln, .55, 0), (96, B.vln, .6, 0), (96, B.glk, .45, 12)): s.play(inst, [(at + b, n + u, d) for b, n, d in m], v, -.2 if inst is B.vln else .2, .35, 0, .2)
    lay(s, B.horn, [(62, 66), (59, 62), (59, 62), (57, 61)] * 3, 4, .45, -.1, .05, .3, start=64); ost(s, B.csp, P[12:], 4, [0, None, 0, 1, None, 0, 2, 1], .5, .7, .3, start=48); cym(s, 48, v=.16); swell(s, 48, .14, 'Short'); swell(s, 80, .2); return s
@track
def frost():  # a held breath: harp, glass and a flute a long way off
    s = Song(58, 4, 14); P = [(45, 52, 59, 60), (41, 48, 57, 64), (48, 55, 59, 64), (43, 50, 59, 62), (45, 52, 60, 67), (41, 52, 57, 60), (50, 57, 60, 64)] * 2
    for i, c in enumerate(P): b = i * 4; s.play(B.harp, [(b + j * .5, n, 3, .9 - .06 * j) for j, n in enumerate((c[0], c[1], c[2], c[3], c[2] + 12, c[3] + 12))], .7, -.25, .7)
    s.play(B.fl, [(8, 76, 3), (11, 74, 1), (12, 71, 4), (16, 72, 2), (18, 76, 2), (20, 81, 4), (24, 79, 2), (26, 76, 2)], .75, .2, .8, .15, .6); s.play(B.solo, [(28, 88, 4), (32, 84, 4), (36, 83, 3), (39, 86, 1), (40, 88, 4), (44, 84, 4), (48, 81, 4), (52, 81, 3.4)], .42, -.2, .8, .4, .8); s.play(B.fl, [(36, 76, 2), (38, 79, 2), (40, 83, 4), (44, 81, 3), (47, 79, 1), (48, 76, 4), (52, 77, 3)], .6, .25, .8, .15, .6)
    s.play(B.glk, [(2.75, 95, 2), (10.75, 88, 2), (18.75, 91, 2), (26.75, 95, 2), (34.75, 88, 2), (42.75, 91, 2), (50.75, 96, 2)], .3, .4, .9); lay(s, B.vln, [(76, 83), (76, 81), (76, 79), (74, 79), (76, 79), (72, 76), (72, 77)], 4, .3, -.3, .9, 1, start=28)
    [s.put(voice(m, 7 * s.b, .24, (600, 1100, 2700), 1.5, 2), b, 0, .9) for b, m in ((0, 69), (8, 71), (16, 72), (28, 69), (36, 71), (44, 72))]; [s.put(hit(f'BellTree_Stroke{i}_v1_Sum', .06), b, .5, .8) for i, b in ((1, 7), (3, 35))]; return s
@track
def inferno():  # a village dance that has had to learn to stand its ground
    s = Song(112, 3, 32); P = [(38, 57, 62, 65), (38, 57, 62, 65), (46, 58, 62, 65), (48, 60, 64, 67), (38, 57, 62, 65), (43, 58, 62, 67), (45, 57, 61, 64), (38, 57, 62, 65)] * 4
    for i, c in enumerate(P): b = i * 3; s.play(B.csp, [(b, c[0], .8), (b + 1.5, c[0] + 7, .6, .7)], 1, .2, .25); s.play(B.spic, [(b + 1, c[1:], .5, .7), (b + 2, c[1:], .5, .6), (b + 2.5, c[2:], .4, .5)], .45, -.3, .3)
    drum(s, grid(range(4, 32), 3, (0, (1.5, .55), (2, .7))), .75); [s.put(hit('Snare2-HitSN_v1_rr1_Sum', .12), i * 3 + q, .25, .3) for i in range(8, 32) for q in (1, 2, 2.5)]
    m = [(0, F4, 1.5), (1.5, G4, .5), (2, A4, 1), (3, D5, 2), (5, C5, 1), (6, Bb4, 1.5), (7.5, A4, .5), (8, G4, 1), (9, E4, 2), (11, C4, 1), (12, F4, 1), (13, A4, 1), (14, D5, 1), (15, G5, 1.5), (16.5, F5, .5), (17, D5, 1), (18, C5, 1), (19, Bb4, .5), (19.5, A4, .5), (20, G4, 1), (21, A4, 3)]
    s.play(B.solo, [(12 + b, n, d) for b, n, d in m], .8, .1, .35, .02, .2); s.play(B.horn, [(36 + b, n, d) for b, n, d in m], .9, -.15, .4, .03, .25); s.play(B.vln, [(60 + b, n + 12, d) for b, n, d in m], .6, -.35, .4, .06, .25); s.play(B.tbn, [(60 + b, n - 12, d) for b, n, d in m], .7, .2, .35, .03, .25); s.play(B.ob, [(84 + b, n, d) for b, n, d in m[:8]], .5, .3, .5, .04, .3)
    bassline(s, [c[0] for c in P[4:]], 3, .55, start=12); timp(s, [(b, 1) for b in range(36, 84, 6)], .5); cym(s, 60, v=.2); swell(s, 60, .2, 'Short'); return s
@track
def mystery():  # five notes and a gap
    s = Song(60, 4, 14); [s.put(pad(m, 15 * s.b, .55, 420, 3, 3), b, 0, .5) for b, m in ((0, 38), (16, 34), (32, 37), (44, 38))]; lay(s, B.trem, [(62, 69), None, (61, 65), None, (62, 67), (62, 65), None], 8, .28, -.3, 1.4, 1.6)
    s.play(B.pnq, motif(2, 1.2, up=12) + motif(30, 1.2, up=12), .8, .1, .85); s.play(B.harp, [(14, 50, 4), (14.4, 57, 4), (14.8, 62, 4), (44, 49, 4), (44.4, 55, 4), (44.8, 61, 4)], .6, -.3, .8); s.play(B.cel, [(16, 38, 4), (20, 39, 4), (24, 37, 6), (46, 38, 6)], .6, .25, .6, .6, 1); s.play(B.bass, [(0, 26 + 12, 6), (32, 37, 6)], .5, 0, .5, .8, 1)
    for b, n, v in ((7, 'susCymb1-bow-3', .1), (22, 'gongscrape_pp', .16), (37, 'susCymb1-scrape1_v1', .06), (50, 'bassdrum_rub2_v1', .2)): s.put(hit(n, v), b, .4 * np.sin(b), .8)
    [s.put(voice(m, 6 * s.b, .22, (350, 750, 2300), 2, 2.4), b, 0, .9) for b, m in ((18, 62), (40, 61), (48, 57))]; return s
@track
def sorrow():
    s = Song(56, 4, 12); P = [Dm, (46, 53, 58, 65), (48, 55, 60, 64), (45, 52, 60, 64), Gm, (41, 53, 60, 65), (46, 53, 58, 62), (45, 52, 57, 61), Dm, (46, 53, 58, 65), (43, 50, 58, 62), (45, 52, 57, 62)]
    for i, c in enumerate(P): b = i * 4; s.play(B.pnq, [(b, c[0], 3.6), (b + 1, c[1], 2.5, .8), (b + 2, c[2], 2, .8), (b + 3, c[3], 1.4, .7)], .85, -.1, .6)
    s.play(B.cel, [(4, F4 - 0, 3), (7, D4, 1), (8, E4, 3), (11, G4, 1), (12, C4, 4), (16, D4, 2), (18, F4, 1), (19, G4, 1), (20, A4 - 12, 4), (24, D4, 3), (27, F4, 1), (28, E4, 4), (32, A4 - 0, 3), (35, G4, 1), (36, F4, 3), (39, E4, 1), (40, D4, 4), (44, D4, 3.4)], .85, .2, .55, .12, .5, 1); lay(s, B.vln, [(74, 77), (70, 77), (70, 74), (69, 74)], 4, .32, -.35, 1, 1.2, start=32); s.play(B.pno, [(34, D5 + 12, 2), (38, C5 + 12, 2), (42, Bb4 + 12, 2), (46, A4 + 12, 2)], .4, .2, .8); return s
@track
def reveal():  # the floor of the story drops
    s = Song(76, 4, 20); P = [(38, 45, 50, 53), (37, 45, 49, 52), (36, 45, 48, 53), (35, 43, 50, 55), (34, 41, 50, 53), (34, 46, 50, 55), (33, 45, 49, 52), (33, 45, 49, 55)]; Q = P + P[:2] ; P = P + P + P[:4]
    ost(s, B.csp, P, 4, [0, 1, 2, 1, 3, 1, 2, 1], .5, .8, .25); lay(s, B.trem, [(c[2] + 12, c[3] + 12) for c in P], 4, .32, -.35, .6, .6); lay(s, B.tbn, [(c[0], c[1]) for c in P[8:]], 4, .55, .15, .2, .4, start=32); bassline(s, [c[0] for c in P], 4, .6)
    s.play(B.vln, [(16, 74, 4), (20, 73, 4), (24, 72, 4), (28, 71, 4), (32, 77, 3), (35, 74, 1), (36, 76, 4), (40, 81, 3), (43, 77, 1), (44, 79, 4), (48, 82, 4), (52, 81, 2), (54, 79, 2), (56, 76, 4), (60, 73, 4)], .65, -.3, .5, .25, .5); s.play(B.hornf, motif(32) + motif(48), .8, -.1, .5, .05, .4); [s.put(voice(m, 7 * s.b, .4), b, 0, .8) for b, m in ((32, 62), (40, 65), (48, 65), (56, 64), (64, 62), (72, 62))]
    drum(s, [b for i in range(8, 16) for b in (i * 4, (i * 4 + 1.5, .7), (i * 4 + 3, .8))], .9, True); timp(s, [(b, 1) for b in range(32, 64, 4)], .7); swell(s, 32, .3, 'Long'); s.put(hit('gongHit_f', .4), 32, 0, .6); s.play(B.pnq, motif(66, 1, up=12), .8, .1, .8); return s
def battle(bpm, bars, P, roots, lead, heavy, major=False):
    """Two layers of the same length: calm play underneath, and what joins when the fight gets desperate."""
    a, b = Song(bpm, 4, bars, tail=3), Song(bpm, 4, bars, tail=3); n = len(P); pr = [P[i % n] for i in range(bars)]; ro = [roots[i % n] for i in range(bars)]; a.hum = b.hum = .003
    ost(a, B.csp, pr, 4, [0, 0, 1, 0, 2, 0, 1, 2] if not major else [0, 1, 2, 1, 0, 1, 2, 3], .5, .95, .3, acc=2, wet=.2); ost(a, B.spic, pr[bars // 4:], 4, [3, 2, 3, 1, 2, 3, 2, 1], .5, .5, -.4, start=bars, acc=4, wet=.25)
    for i in range(bars): q = i * 4; a.put(sub(ro[i], .9 * a.b, .8), q); a.put(sub(ro[i], .5 * a.b, .6), q + 1.5); a.put(sub(ro[i], .5 * a.b, .6), q + 2.5); a.put(kick(.8), q); a.put(kick(.55), q + 2.5); drum(a, [(q + 1, .7), (q + 2, .8), (q + 3, .65), (q + 3.5, .6)] if i % 4 < 3 else [(q + j * .5, .6 + .05 * j) for j in range(8)], .6)
    for at, inst, v, u, L in lead: a.play(inst, [(at + x, m + u, d) for x, m, d in L], v, -.12, .4, .03, .25)
    for i in range(bars):
        q = i * 4; [b.put(kick(.7), q + j) for j in (1, 3)]; [b.put(hat(.9 if j % 2 else .55), q + j * .5, .35, .1) for j in range(8)]; b.put(hit(f'Snare2-HitSN_v5_rr{i % 2 + 1}_Sum', .3), q + 1, .1, .25); b.put(hit(f'Snare2-HitSN_v5_rr{(i + 1) % 2 + 1}_Sum', .3), q + 3, .1, .25)
        for j in range(16): b.put(pulse(pr[i][[0, 2, 1, 3][j % 4]] + 12, .1, .34, 2200), q + j * .25, .4 * (-1) ** j, .15)
        if i % 2 == 0: b.play(B.tbn, [(q, (pr[i][0] if pr[i][0] > 38 else pr[i][0] + 12, pr[i][1]), .9), (q + 1.5, (pr[i][0] if pr[i][0] > 38 else pr[i][0] + 12, pr[i][1]), .7)], .75 * heavy, .2, .3, .01, .2)
    lay(b, B.vln, [(c[2] + 12, c[3] + 12) for c in pr], 4, .4, -.3, .1, .3); timp(b, [(i * 4, 1) for i in range(bars)] + [(i * 4 + 3.5, 2) for i in range(1, bars, 2)], .6); [cym(a, x, v=.22) for x in range(0, bars * 4, 32)]; [swell(a, x, .16, 'Short') for x in range(32, bars * 4, 32)]; return a, b
@track
def echoes():  # fighting something that remembers you
    P = [(38, 50, 57, 62), (38, 50, 58, 62), (36, 48, 55, 64), (34, 50, 58, 65), (38, 50, 57, 65), (43, 50, 58, 67), (45, 52, 57, 61), (45, 52, 55, 61)]; m2 = [(0, F5, 1.5), (1.5, E5, .5), (2, D5, 2), (4, D5, 1), (5, E5, 1), (6, F5, 1), (7, A5, 1), (8, G5, 1.5), (9.5, F5, .5), (10, E5, 2), (12, D5, 3), (15, C5, 1), (16, F5, 1.5), (17.5, G5, .5), (18, A5, 2), (20, G5, 2), (22, F5, 2), (24, E5, 4), (28, 73, 4)]
    return battle(142, 24, P, [38, 34, 36, 34, 38, 31, 33, 33], [(0, B.horn, .85, 0, motif(0) + motif(16)), (32, B.vln, .75, 0, m2), (64, B.hornf, .85, 0, motif(0) + motif(16)), (64, B.vln, .5, 12, motif(0) + motif(16))], 1)
@track
def friends():  # fighting somebody you would rather be having supper with
    P = [(41, 53, 60, 69), (48, 52, 60, 67), (38, 53, 62, 69), (46, 53, 62, 65), (41, 53, 60, 69), (45, 52, 60, 64), (46, 53, 58, 65), (48, 55, 60, 64)]; m = [(0, C5, 1), (1, A4, .5), (1.5, C5, .5), (2, F5, 1.5), (3.5, G5, .5), (4, E5, 2), (6, C5, 1), (7, D5, 1), (8, F5, 1.5), (9.5, E5, .5), (10, D5, 1), (11, A4, 1), (12, D5, 2), (14, C5, 2), (16, A5, 1.5), (17.5, G5, .5), (18, F5, 1), (19, C5, 1), (20, E5, 2), (22, C5, 2), (24, D5, 1), (25, F5, 1), (26, D5, 2), (28, E5, 2), (30, G5, 2)]
    return battle(134, 24, P, [41, 36, 38, 34, 41, 33, 34, 36], [(0, B.spic, .7, 0, m), (32, B.horn, .8, -12, m), (32, B.solo, .5, 0, m), (64, B.vln, .7, 0, m), (64, B.horn, .6, -12, m)], .7, True)
@track
def hearth():  # tea, stew and people who are bad at saying things
    s = Song(92, 3, 24); P = [(41, 57, 60, 65), (38, 57, 62, 65), (46, 58, 62, 65), (48, 58, 60, 64), (41, 57, 60, 65), (45, 57, 60, 64), (46, 58, 62, 65), (48, 60, 64, 67)] * 3
    for i, c in enumerate(P): b = i * 3; s.play(B.harp, [(b, c[0], 2), (b + 1, c[1:3], 1, .7), (b + 2, c[2:], 1, .65)], .7, -.25, .4); s.play(B.csp, [(b, c[0], .8)], .6, .2, .3)
    m = [(0, C5, 1.5), (1.5, D5, .5), (2, C5, 1), (3, A4, 2), (5, F4, 1), (6, Bb4, 1), (7, D5, 1), (8, F5, 1), (9, E5, 2), (11, C5, 1), (12, F5, 1.5), (13.5, E5, .5), (14, D5, 1), (15, C5, 2), (17, A4, 1), (18, Bb4, 1), (19, A4, .5), (19.5, G4, .5), (20, A4, 1), (21, G4, 3)]
    s.play(B.fl, [(b, n, d) for b, n, d in m], .7, .2, .5, .03, .3); s.play(B.ob, [(24 + b, n, d) for b, n, d in m], .55, .25, .5, .04, .3); s.play(B.solo, [(48 + b, n, d) for b, n, d in m], .55, .1, .5, .05, .3); s.play(B.fl, [(48 + b, n + 0, d) for b, n, d in m], .35, .25, .5, .05, .3); lay(s, B.cel, [(c[1],) for c in P[8:]], 3, .4, .3, .2, .4, start=24); return s
@track
def meridian():  # the city, exactly as she remembers it
    s = Song(66, 4, 16); P = [(41, 60, 65, 69), (48, 60, 64, 67), (38, 57, 65, 69), (46, 58, 65, 70), (41, 60, 65, 72), (45, 57, 64, 72), (46, 58, 62, 70), (48, 58, 64, 67)] * 2
    for i, c in enumerate(P): b = i * 4; s.play(B.harp, [(b + j * .5, n, 2, .85) for j, n in enumerate((c[0], c[1], c[2], c[3], c[2] + 12, c[3], c[2], c[1]))], .55, -.25, .6); s.put(voice(c[2], 3.9 * s.b, .34, (650, 1080, 2650), .9, 1.2), b, -.2, .8); s.put(voice(c[3], 3.9 * s.b, .28, (650, 1080, 2650), .9, 1.2), b, .2, .8)
    s.play(B.fl, [(8, A5, 3), (11, G5, 1), (12, F5, 2), (14, D5, 2), (16, C5, 1.5), (17.5, F5, .5), (18, A5, 2), (20, G5, 4), (24, F5, 2), (26, D5, 2), (28, E5, 4)], .6, .2, .7, .08, .5); s.play(B.solo, [(32 + b, m + 12, d) for b, m, d in motif(0)] + [(44, D5, 2), (46, F5, 2), (48, A5, 2), (50, G5, 1), (51, F5, 1), (52, E5, 4), (56, D5, 3), (59, F5, 1), (60, E5, 4)], .6, .1, .7, .1, .5); lay(s, B.cel, [(c[0],) for c in P[8:]], 4, .5, .3, .5, .7, start=32); s.play(B.glk, [(b * 4 + 3.5, P[b][3] + 24, 1) for b in range(0, 16, 2)], .22, .4, .9); s.play(B.pnq, [(56, 81, 1), (57, 79, 1), (58, 77, 2)], .6, 0, .8); return s
@track
def finale():  # stand, and do not strike
    s = Song(88, 4, 32); A = [Dm, Bb, F, C]; Z = [Dm, Bb, Gm, A7]; P = A + Z + A + Z + A + Z + A + [(46, 53, 62, 65), (43, 55, 62, 67), (45, 57, 62, 64), (45, 57, 61, 64)]
    ost(s, B.pnq, P[:8], 4, [0, 1, 2, 1, 3, 1, 2, 1], .5, .85, -.1, acc=8, wet=.5); ost(s, B.csp, P[4:], 4, [0, 0, 1, 0, 2, 0, 1, 0], .5, .8, .3, start=16); ost(s, B.spic, P[12:], 4, [3, 2, 1, 2, 3, 2, 1, 2], .5, .5, -.4, start=48); bassline(s, [c[0] - 12 if c[0] > 47 else c[0] for c in P[8:]], 4, .75, start=32)
    s.play(B.cel, motif(16, 1, up=-12), .8, .2, .5, .1, .4); s.play(B.horn, motif(32), .9, -.1, .5, .05, .4); s.play(B.solo, [(48 + b, m + 12, d) for b, m, d in motif(0)], .6, .1, .6, .08, .4); s.play(B.vln, [(64 + b, m + 12, d) for b, m, d in motif(0)] + [(80, F5 + 12, 2), (82, E5 + 12, 2), (84, D5 + 12, 4), (88, D5 + 12, 2), (90, F5 + 12, 2), (92, E5 + 12, 4)], .7, -.3, .5, .1, .4); s.play(B.hornf, motif(64) + motif(80) + motif(96) + [(112, 70, 4), (116, 74, 4), (120, 72, 2), (122, 76, 2), (124, 73, 4)], .9, -.1, .5, .04, .4); s.play(B.tbn, motif(96, up=-12) + [(112, (46, 53), 4), (116, (43, 50), 4), (120, (45, 52), 4), (124, (45, 52), 4)], .75, .2, .4, .04, .4); s.play(B.vln, [(96 + b, m + 12, d) for b, m, d in motif(0)] + [(112, 82, 4), (116, 86, 4), (120, 84, 2), (122, 88, 2), (124, 85, 4)], .75, -.3, .5, .08, .4)
    [s.put(voice(P[i][2] + (12 if i > 23 else 0), 3.9 * s.b, .5, (620, 1000, 2600)), i * 4, 0, .8) for i in range(12, 32)]; drum(s, grid(range(8, 16), 4, (0, (2.5, .7), (3, .7))), .75); drum(s, grid(range(16, 32), 4, (0, (1, .7), (1.5, .8), (2, .9), (3, .8), (3.5, .7))), 1, True); timp(s, [(b, 1) for b in range(64, 128, 4)], .7); [cym(s, b, 'crash1_ff_rr1', .3) for b in (64, 96)]; swell(s, 32, .14); swell(s, 64, .3, 'Long'); swell(s, 96, .3); return s
@track
def dawn():  # the tune, finished
    s = Song(72, 4, 16); P = [(50, 57, 62, 66), (43, 55, 62, 71), (47, 54, 62, 66), (45, 57, 61, 64), (43, 55, 59, 62), (50, 57, 62, 66), (43, 55, 62, 64), (45, 52, 61, 64)] * 2
    for i, c in enumerate(P): b = i * 4; s.play(B.pnq, [(b, c[0], 3.5), (b + .5, c[1], 2), (b + 1, c[2], 2), (b + 1.5, c[3], 2), (b + 2.5, c[2] + 12, 1.4, .8)], .8, -.1, .6)
    m = [(0, D5, 1.5), (1.5, A5, 1.5), (3, G5, 1), (4, 78, 2), (6, 73, 2), (8, D5 + 12, 4), (13, A5, 1), (14, G5, 1), (15, 78, 1), (16, 79, 1.5), (17.5, 78, .5), (18, 76, 2), (20, 78, 3), (23, A5, 1), (24, 76, 4), (28, 73, 2), (30, 76, 2)]
    s.play(B.solo, m, .62, .1, .65, .08, .45); s.play(B.vln, [(32 + b, n, d) for b, n, d in m], .7, -.3, .55, .15, .5); s.play(B.horn, [(32 + b, n - 12, d) for b, n, d in m], .6, -.05, .5, .06, .4); lay(s, B.cel, [(c[0],) for c in P[4:]], 4, .5, .3, .4, .6, start=16); lay(s, B.vln, [(c[2], c[3]) for c in P[8:]], 4, .35, -.35, .5, .6, start=32); s.play(B.glk, [(40, D5 + 12, 2), (56, 88, 2), (12, 93, 2)], .35, .3, .8); bassline(s, [38, 43, 47, 45, 43, 38, 40, 45], 4, .5, start=32); swell(s, 32, .12); return s
def sting(notes, bpm=90, beats=8): s = Song(bpm, beats, 1, loop=False, tail=3); notes(s); return s
@track
def end():
    def f(s): s.play(B.pno, [(0, D4, 3), (.5, A4, 3), (1, G4, 3), (1.5, F4, 3), (2, C5, 5)], .8, 0, .7); s.play(B.vln, [(1.5, (62, 69), 6), (2, (72, 77), 5.5)], .5, -.2, .6, .5, 1.5); s.play(B.horn, [(2, (50, 57), 5)], .6, .1, .5, .4, 1.2); s.put(hit('gongHit_p', .3), 2, 0, .7); s.play(B.glk, [(3.5, C5 + 24, 2)], .3, .3, .9)
    return sting(f)
@track
def triumph():
    def f(s): s.play(B.hornf, [(0, D4, .5), (.5, G4, .5), (1, A4, 1), (2, D5, 4)], .9, -.1, .4, .02, .6); s.play(B.tbn, [(1, (45, 52), 1), (2, (50, 57), 4)], .7, .2, .4, .02, .6); s.play(B.vln, [(2, (66, 74, 81), 4)], .55, -.3, .5, .1, 1); timp(s, [(1, 2), (1.5, 2), (2, 1)], .9); cym(s, 2, v=.3); drum(s, [0, (1, .7), 2], .9, True)
    return sting(f, 112)
@track
def found():
    def f(s): s.play(B.harp, [(i * .25, n, 3, .9) for i, n in enumerate((62, 67, 69, 72, 74, 81))], .8, -.2, .7); s.play(B.glk, [(1.5, 86, 2), (1.75, 93, 2)], .35, .3, .8); s.play(B.fl, [(1.5, 81, 2.5)], .4, .2, .8, .1, .8)
    return sting(f, 96, 5)

def enc(x, name, loop, s):
    pre = int(.12 * SR)
    if loop: x = np.concatenate([x[-pre:], x, x[:pre]])  # periodic on both sides, so any decoder delay is harmless
    w = f'{LAB}/{name}.wav'; sf.write(w, x, SR, subtype='PCM_16'); out = f'{ROOT}/media/music/{name}.mp3'; os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', w, '-c:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', '-map_metadata', '-1', out], check=True)
    k = np.abs(x); print(f'{name:12s} {s.len / SR:6.1f}s peak {k.max():.2f} rms {20 * np.log10(np.sqrt(np.mean(x ** 2))):.1f} dB  {os.path.getsize(out) // 1024} KB', flush=True)
meta_path = f'{ROOT}/media/music/loops.json'
for name, f in T.items():
    if ONLY and name not in ONLY: continue
    q = f(); q = q if isinstance(q, tuple) else (q,); out = [z.render(-18.5 if i == 0 else -21) for i, z in enumerate(q)]
    for i, (z, x) in enumerate(zip(q, out)): enc(x, name + ('' if i == 0 else '-hot'), z.loop, z)
    open(f'{LAB}/{name}.json', 'w').write(json.dumps({'secs': round(q[0].len / SR, 5), 'loop': q[0].loop, 'hot': len(q) > 1}))
M = {n: json.load(open(f'{LAB}/{n}.json')) for n in T if os.path.exists(f'{LAB}/{n}.json')}; json.dump(M, open(meta_path, 'w'), indent=1)

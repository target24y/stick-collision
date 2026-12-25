"""TARGET's theme, "The Seventh Beat". python tools/audio/convergence.py

Seven beats to the bar. The first six are the notes of the bell; the seventh is left empty, until halfway through
something finally answers it. Made only of oscillators and filtered noise, so nothing in it belongs to anybody else.
Writes media/music/convergence.mp3 and its row in loops.json, and leaves every other piece alone."""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 44100; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); B = 60 / 112; BAR = 7 * B; BARS = 16; N = int(round(BAR * BARS * SR)); rng = np.random.default_rng(7)
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(x, t, pan=0, send=.35, gain=1):
    """Everything is written into a ring, so the end of the piece runs into its beginning with no seam at all."""
    a = (pan + 1) * np.pi / 4; y = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.414 * gain; i = (int(round(t * SR)) + np.arange(len(x))) % N; np.add.at(dry, i, y * (1 - send * .4)); np.add.at(wet, i, y * send)
def env(n, a, d, p=1.0): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d) ** p * np.minimum(1, (n / SR - t) / .02)
def glass(m, dur=2.4, v=1):  # struck glass: a clear tone, a partial that is slightly wrong, a tick of air
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); x = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 7) * np.sin(2 * np.pi * f * 3.01 * t)) * env(n, .003, dur * .3) + .22 * np.sin(2 * np.pi * f * 2.756 * t) * env(n, .002, dur * .1) + .1 * np.sin(2 * np.pi * f * 5.4 * t) * env(n, .001, .06); return x * v
def pad(notes, dur, v=1):
    n = int((dur + 1.6) * SR); t = np.arange(n) / SR; x = np.zeros((n, 2)); e = np.minimum(1, t / 1.1) * np.clip((dur + 1.6 - t) / 1.6, 0, 1)
    for k, m in enumerate(notes):
        for d, c in ((-.07, 0), (.06, 1), (.0, k % 2)):
            f = hz(m + d) ; ph = 2 * np.pi * f * t + rng.uniform(0, 6.28); x[:, c] += sum(np.sin(ph * h) / h ** 1.7 * np.exp(-h * .12) for h in range(1, 8))
    return x * (e * v / len(notes))[:, None] * (.82 + .18 * np.sin(2 * np.pi * t / (BAR * 2)))[:, None]
def put2(x, t, send=.5): i = (int(round(t * SR)) + np.arange(len(x))) % N; np.add.at(dry, i, x * (1 - send * .4)); np.add.at(wet, i, x * send)
def bass(m, dur, v=1): n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); x = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * h * 2.4) for h in range(1, 9)); return np.tanh(x * 1.2) * env(n, .006, dur * .7) * v
def lead(m, dur, v=1, prev=None):  # somewhere between a viola and a musical saw
    n = int((dur + .35) * SR); t = np.arange(n) / SR; g = m + (0 if prev is None else (prev - m) * np.exp(-t * 26)); vib = .16 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .25) * 3, 0, 1); ph = 2 * np.pi * np.cumsum(hz(g + vib)) / SR; x = sum(np.sin(ph * h) * a for h, a in ((1, 1), (2, .42), (3, .2), (4, .1), (5, .05))); return x * np.minimum(1, t / .06) * np.clip((dur + .35 - t) / .35, 0, 1) * v
def drum(f0=96, dur=.7, v=1, snap=.25): n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f0 * .42 + f0 * .58 * np.exp(-t * 22)) / SR; return (np.sin(ph) * np.exp(-t * 6.5) + snap * sosfilt(butter(2, 1400, 'lp', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t * 40)) * v * np.minimum(1, (n / SR - t) / .02)
def tick(f=7600, dur=.05, v=1): n = int(dur * SR); t = np.arange(n) / SR; return sosfilt(butter(2, [f * .75, min(f * 1.3, 20000)], 'bp', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / (dur * .22)) * v
def swell(dur, v=1): n = int(dur * SR); t = np.arange(n) / n; return sosfilt(butter(2, [700, 6000], 'bp', fs=SR, output='sos'), rng.standard_normal(n)) * t ** 3 * np.minimum(1, (1 - t) * 40) * v
SIX = [62, 65, 67, 69, 72, 74]; SHAPE = [[0, 1, 2, 3, 4, 5], [3, 1, 4, 2, 5, 3], [5, 3, 4, 1, 2, 0], [0, 3, 1, 4, 2, 5]]
CHORD = [[38, [50, 57, 60, 64, 65]], [34, [50, 53, 58, 60, 65]], [31, [50, 55, 58, 62, 69]], [33, [52, 55, 60, 62, 67]], [38, [50, 57, 60, 64, 69]], [41, [53, 57, 60, 64, 67]], [34, [50, 53, 57, 62, 65]], [33, [49, 52, 57, 62, 64]]]
at = lambda bar, beat: (bar * 7 + beat) * B
for b in range(BARS):
    root, ch = CHORD[(b // 1) % 8] if b >= 4 else CHORD[0]; part = b // 4; quiet = b == 15
    for i, k in enumerate(SHAPE[b % 4]): put(glass(SIX[k] + (12 if part == 3 and i % 2 else 0), 2.6, .15 + .05 * (i == 0)), at(b, i), (-.55, .4, -.2, .6, -.4, .2)[i], .55)
    if part >= 1:  # the seventh beat: first a door closing far away, then an answer
        put(drum(70, 1.1, .3), at(b, 6), 0, .5)
    if part >= 2:
        for m, v in ((76, .2), (88, .07)) + (((64, .12),) if part == 3 else ()): put(glass(m, 3.4, v), at(b, 6), 0, .75)
        for i in range(12): put(glass(SIX[(i * 5 + b) % 6] + 12, .7, .035 + .015 * (i % 3 == 0)), at(b, i * .5 + .25), .8 * np.sin(i * 1.9), .5)
    if b >= 2: put2(pad(ch if b >= 4 else [50, 57, 62], BAR, .2 if part < 3 else .25), at(b, 0) - .1)
    if part == 0: put(drum(58, 1.4, .3, .05), at(b, 0), 0, .4); put(drum(58, 1.2, .16, .02), at(b, .5), 0, .4)
    if part >= 1 and not quiet:
        for i, (q, g) in enumerate([(0, 1), (.75, .6), (1.5, .8), (2, .6), (3, .95), (3.75, .6), (4.5, .8), (5, .6), (5.5, .55)]): put(bass(root + (12 if i in (3, 7) else 7 if i == 8 else 0), .46, .26 * g), at(b, q), 0, .08)
        for q in range(14): put(tick(8200 if q % 2 else 6200, .06, .13 if q % 2 else .08), at(b, q * .5), .35 if q % 2 else -.3, .15)
    if part >= 2 and not quiet:
        for q, f, g in ((0, 92, .5), (1.5, 92, .32), (3, 92, .46), (4.5, 92, .34), (5.5, 78, .3)): put(drum(f, .55, g), at(b, q), 0, .12)
        for q in (2, 5): put(tick(2300, .17, .34), at(b, q), .1, .35)
        if b % 4 == 3: [put(drum(110 - i * 7, .4, .2 + i * .05), at(b, 5 + i * .25), -.4 + i * .1, .3) for i in range(8)]
TUNE = {4: [(0, 69, 3), (3, 67, 1.5), (4.5, 65, 2.5)], 5: [(0, 62, 4), (4, 65, 1), (5, 67, 2)], 6: [(0, 70, 3), (3, 69, 1.5), (4.5, 67, 2.5)], 7: [(0, 64, 6)],
 8: [(0, 74, 3), (3, 72, 1.5), (4.5, 69, 1.5), (6, 76, 1)], 9: [(0, 77, 2), (2, 76, 1), (3, 72, 3), (6, 76, 1)], 10: [(0, 74, 1.5), (1.5, 70, 1.5), (3, 74, 3), (6, 76, 1)], 11: [(0, 73, 3), (3, 69, 3), (6, 76, 1)],
 12: [(0, 81, 3), (3, 79, 1.5), (4.5, 77, 1.5), (6, 76, 1)], 13: [(0, 77, 2), (2, 79, 1), (3, 81, 3), (6, 84, 1)], 14: [(0, 82, 1.5), (1.5, 81, 1.5), (3, 77, 3), (6, 76, 1)], 15: [(0, 76, 6.6)]}
for b, L in TUNE.items():
    prev = None
    for q, m, d in L: put(lead(m - 12 if b < 8 else m, d * B * .98, .13 if b < 8 else .115, None if prev is None else prev), at(b, q), .12, .5); prev = m - 12 if b < 8 else m
for b in (3, 7, 11, 15): put(swell(3 * B, .11), at(b, 4), 0, .5)
# the room: a long, dark hall, folded round the ring like everything else
n = int(SR * 3.6); t = np.arange(n) / SR; ir = np.stack([sosfilt(butter(2, [180, 5200], 'bp', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t * 1.9) * np.minimum(1, t / .02) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); hall = np.fft.irfft(np.fft.rfft(wet, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0); x = dry + hall * .62
f = np.fft.rfftfreq(N, 1 / SR); H = 1 / (1 + (28 / np.maximum(f, 1e-3)) ** 4); x = np.fft.irfft(np.fft.rfft(x, axis=0) * H[:, None], N, axis=0)
def loud(y): w = int(SR * .4); m = sosfilt(butter(2, 90, 'hp', fs=SR, output='sos'), y.mean(1)); e = np.array([np.mean(m[i:i + w] ** 2) for i in range(0, len(m) - w, w // 2)]); return 10 * np.log10(np.mean(e[e > e.mean() * .1]))
ref, _ = sf.read(f'{ROOT}/media/music/phantom.mp3', always_2d=True); x *= 10 ** ((loud(ref) - loud(x)) / 20); over = np.abs(x) > .75; x = np.where(over, np.sign(x) * (.75 + .2 * np.tanh((np.abs(x) - .75) / .2)), x)
print('loudness', round(loud(x), 1), 'against', round(loud(ref), 1), 'peak', round(float(np.abs(x).max()), 2), 'seam', round(float(np.abs(x[0] - x[-1]).max()), 4)); pre = int(.12 * SR); y = np.concatenate([x[-pre:], x, x[:pre]])
sf.write(f'{ROOT}/media/music/convergence.mp3', y, SR, format='MP3', subtype='MPEG_LAYER_III', compression_level=.7, bitrate_mode='CONSTANT'); p = f'{ROOT}/media/music/loops.json'; L = json.load(open(p)); L['convergence'] = {'secs': round(N / SR, 5), 'loop': True, 'hot': False}; json.dump(L, open(p, 'w'), indent=1); print(round(N / SR, 2), 's', os.path.getsize(f'{ROOT}/media/music/convergence.mp3') // 1024, 'KB')

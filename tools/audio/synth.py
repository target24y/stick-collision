"""A very small orchestra: CC0 recordings from VSCO 2 Community Edition plus a few plain oscillators.
Every sample is tuned by measuring it, so the odd octave names in the library do not matter."""
import os, re, glob, sys, json, hashlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 44100
STEP = dict(C=0, Cs=1, D=2, Ds=3, E=4, F=5, Fs=6, G=7, Gs=8, A=9, As=10, B=11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(11)

def read(path):
    x, r = sf.read(path, dtype='float32', always_2d=True)
    if r != SR: x = resample_poly(x, SR, r, axis=0)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    e = np.abs(x).max(1); on = np.argmax(e > e.max() * .02); return x[max(0, on - 200):, :2]

def pitch(x, letter):
    """Fundamental in midi, given the note name without its octave."""
    m = x[:, 0] + x[:, 1]; a = m[int(.25 * SR):int(.25 * SR) + 16384] if len(m) > SR * .7 else m[1500:1500 + 16384]; a = a - a.mean(); n = len(a)
    f = np.abs(np.fft.rfft(a * np.hanning(n), 131072)); df = SR / 131072; best = None
    for o in range(1, 9):
        base = 12 * (o + 1) + letter
        if not 24 <= base <= 108: continue
        for c in np.arange(-.45, .46, .05):
            h = hz(base + c); s = 0
            for k in range(1, 9):
                i = int(round(h * k / df))
                if i < len(f) - 3: s += np.log1p(f[i - 2:i + 3].max()) * (1 if k == 1 else .75)
            odd = sum(np.log1p(f[int(round(h * (k + .5) / df))]) for k in range(1, 5) if h * (k + .5) / df < len(f) - 3)
            s -= odd * .9
            if best is None or s > best[0]: best = (s, base + c)
    return best[1]

class Inst:
    def __init__(s, folder, pat, gain=1, octave=None):
        s.z = []; s.gain = gain
        for p in sorted(glob.glob(f'{folder}/{pat}')):
            m = re.search(r'_([A-G]s?)(\d)(?:_|\.)', os.path.basename(p))
            if not m: continue
            x = read(p); name = 12 * (int(m[2]) + 1) + STEP[m[1]]; s.z.append([name, pitch(x, STEP[m[1]]), x / (np.sqrt(np.mean(x[:SR] ** 2)) + 1e-6) * .1])
        # the library is consistent inside one instrument: take the offset most samples agree on
        off = [round((q - n) / 12) for n, q, _ in s.z]; o = octave if octave is not None else max(set(off), key=off.count); s.off = o
        for z in s.z: d = z[1] - z[0]; z[1] = z[0] + 12 * o + (d - round(d / 12) * 12 if abs(d - round(d / 12) * 12) < .5 else 0)
        s.n = 0
    def note(s, m, dur, vel=1, att=.0, rel=.25):
        s.n += 1; near = sorted(s.z, key=lambda z: abs(z[1] - m)); c = [z for z in near if abs(abs(z[1] - m) - abs(near[0][1] - m)) < .6]; z = c[s.n % len(c)]
        r = 2 ** ((m - z[1]) / 12); n = min(int((dur + rel) * SR), int((len(z[2]) - 2) / r)); i = np.arange(n) * r; k = i.astype(int); f = (i - k)[:, None]; x = z[2][k] * (1 - f) + z[2][k + 1] * f
        e = np.ones(n); a = int(att * SR); R = min(int(rel * SR), n)
        if a: e[:min(a, n)] = np.linspace(0, 1, a)[:n] ** 1.3
        e[-R:] *= np.linspace(1, 0, R) ** 1.4; return x * e[:, None] * vel * s.gain

class Song:
    """bpm, beats per bar, bars. Notes are placed in beats; the tail wraps round so the file loops without a seam."""
    def __init__(s, bpm, meter, bars, loop=True, tail=4.5):
        s.b = 60 / bpm; s.meter = meter; s.bars = bars; s.loop = loop; s.len = int(round(bars * meter * s.b * SR)); s.dry = np.zeros((s.len + int(tail * SR), 2)); s.wet = np.zeros_like(s.dry); s.hum = .006
    def put(s, x, beat, pan=0, wet=.35, gain=1):
        t = int(max(0, beat * s.b + (rng.normal() * s.hum if s.hum else 0)) * SR)
        if t >= len(s.dry): return
        x = x[:len(s.dry) - t]; l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; y = x * np.array([l, r]) * gain; s.dry[t:t + len(x)] += y * (1 - wet * .4); s.wet[t:t + len(x)] += y * wet
    def play(s, inst, notes, vel=1, pan=0, wet=.35, att=0, rel=.25, legato=1.0, up=0):
        for n in notes: beat, m, d = n[:3]; v = n[3] if len(n) > 3 else 1; [s.put(inst.note(q + up, d * legato * s.b, vel * v, att, rel), beat, pan, wet) for q in (m if isinstance(m, (list, tuple)) else [m])]
    def render(s, level=-17, size=2.6, bright=5200):
        n = int(size * SR); t = np.arange(n) / SR; ir = rng.standard_normal((n, 2)) * (np.exp(-t * 6.9 / size) * np.minimum(1, t / .02))[:, None]; ir = sosfilt(butter(1, [180, bright], 'bp', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
        w = np.stack([fftconvolve(s.wet[:, c], ir[:, c])[:len(s.wet)] for c in (0, 1)], 1); x = s.dry + w * .9; x = sosfilt(butter(2, 32, 'hp', fs=SR, output='sos'), x, axis=0)
        if s.loop: tail = x[s.len:]; x = x[:s.len].copy(); x[:len(tail)] += tail[:s.len]
        k = sosfilt(butter(2, 90, 'hp', fs=SR, output='sos'), x.mean(1)); W = SR // 2; e = np.array([np.mean(k[i:i + W] ** 2) for i in range(0, len(k) - W, W)]); e = e[e > e.max() * .02]; x *= 10 ** ((level - 10 * np.log10(e.mean())) / 20)
        # soft knee, so a full brass chord never clips
        a = np.abs(x); x = np.where(a > .6, np.sign(x) * (.6 + .32 * np.tanh((a - .6) / .32)), x)
        if not s.loop: x[-SR // 2:] *= np.linspace(1, 0, SR // 2)[:, None]
        return x

# ---- plain oscillators, for the parts of this world that run on current rather than wood ----
def env(n, a, r): e = np.ones(n); a = min(n, int(a * SR)); r = min(n, int(r * SR)); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def pad(m, dur, vel=.1, cut=1400, att=.8, rel=1.2, det=.08):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for i, d in enumerate((-det, 0, det, det * 1.7)): f = hz(m + d); p = (t * f + i * .37) % 1; o[:, i % 2] += (2 * p - 1); o[:, (i + 1) % 2] += (2 * p - 1) * .5
    return sosfilt(butter(2, cut, 'lp', fs=SR, output='sos'), o, axis=0) * env(n, att, rel)[:, None] * vel * .3
def voice(m, dur, vel=.1, vowel=(500, 900, 2500), att=.6, rel=1.0):
    """A choir of nobody: detuned saws through vowel formants."""
    n = int((dur + rel) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for i in range(6): v = 1 + .0035 * np.sin(2 * np.pi * (4.6 + i * .17) * t + i); f = hz(m + (i - 2.5) * .06); p = np.cumsum(f * v) / SR % 1; o[:, i % 2] += 2 * p - 1
    y = sum(sosfilt(butter(2, [F * .86, F * 1.16], 'bp', fs=SR, output='sos'), o, axis=0) * g for F, g in zip(vowel, (1, .6, .2))); return y * env(n, att, rel)[:, None] * vel * .55
def pulse(m, dur, vel=.1, cut=3000, w=.3):
    n = int((dur + .06) * SR); t = np.arange(n) / SR; p = (t * hz(m)) % 1; o = np.where(p < w, 1., -1.) + np.where((t * hz(m) * 1.004) % 1 < .5, .6, -.6); o = sosfilt(butter(2, cut, 'lp', fs=SR, output='sos'), o) * np.exp(-t * 5.5) * env(n, .003, .05); return np.stack([o, o], 1) * vel * .2
def sub(m, dur, vel=.3): n = int((dur + .1) * SR); t = np.arange(n) / SR; o = np.sin(2 * np.pi * hz(m) * t) + .25 * np.sin(4 * np.pi * hz(m) * t); o *= env(n, .01, .1); return np.stack([o, o], 1) * vel * .3
def kick(vel=1): n = int(.35 * SR); t = np.arange(n) / SR; o = np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 30)) / 3)) * np.exp(-t * 11); return np.stack([o, o], 1) * vel * .6
def hat(vel=1, d=.05): n = int(d * 5 * SR); o = sosfilt(butter(2, 7500, 'hp', fs=SR, output='sos'), rng.standard_normal((n, 2)), axis=0) * np.exp(-np.arange(n) / SR / d)[:, None]; return o * vel * .08
def snap(vel=1): n = int(.25 * SR); t = np.arange(n) / SR; o = sosfilt(butter(2, [900, 5200], 'bp', fs=SR, output='sos'), rng.standard_normal((n, 2)), axis=0) * np.exp(-t * 20)[:, None]; return o * vel * .3

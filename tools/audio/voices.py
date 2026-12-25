"""Record the dialogue. python tools/audio/voices.py <kokoro folder> <us|gb> [pack ...]

Reads src/story/script/*.js, speaks each line with its character's retained profile (voices.json) and writes
media/voice/<pack>/<id>.mp3. A line is only recorded again when its text, delivery or profile changes, so the
finished performance stays put. Development tool: nothing here ships with the game."""
import sys, json, re, os, hashlib, subprocess, glob, time
import numpy as np, sherpa_onnx, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
K, LANG, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); CFG = json.load(open(f'{HERE}/voices.json', encoding='utf8')); P = CFG['profiles']
FF = os.environ.get('FFMPEG'); LAB = os.environ.get('VOICE_LAB', f'{ROOT}/audio-lab/voice'); SR = 24000
NAMES = 'af_alloy af_aoede af_bella af_heart af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_isabella bf_lily bm_daniel bm_fable bm_george bm_lewis'.split()
MOOD = {'': (1, 0, 0), 'soft': (.94, 0, -2.5), 'low': (.93, -.35, -1.5), 'slow': (.86, 0, 0), 'quick': (1.1, .15, 0), 'loud': (1.02, .35, 1.5), 'far': (.94, 0, -1)}  # speed, semitones, dB

def lines():
    for f in sorted(glob.glob(f'{ROOT}/src/story/script/*.js')):
        pack = os.path.basename(f)[:-3]
        for l in subprocess.run(['node', f'{HERE}/lines.mjs'], capture_output=True, text=True, encoding='utf8', check=True).stdout.splitlines() if pack == 'workshop' else open(f, encoding='utf8'):
            m = re.match(r'^(\S+) (\w+)(?: (\w+))? \| (.+?)\s*$', l)
            if m: yield pack, m[1], m[2], m[3] or '', m[4].split(' || ')[0]

def lexicon(lang):
    """The model's dictionary plus this world's names and any endings it lacks."""
    D = {}
    for l in open(f'{K}/lexicon-{lang}-en.txt', encoding='utf8'):
        w, _, p = l.rstrip('\n').partition(' '); D.setdefault(w.lower(), p)
    add = dict(CFG['names'][lang]); miss = set(); voiceless = set('ptkfθ'); hiss = set('szʃʒʧʤ')
    def end(p, kind):
        q = p.split()[-1]
        if kind == 's': return p + (' ᵻ z' if q in hiss else ' s' if q in voiceless else ' z')
        return p + (' ᵻ d' if q in 'td' else ' t' if q in voiceless | set('sʃʧ') else ' d')
    def make(w):
        if w in add: return add[w]
        if w in D: return D[w]
        for suf, kind, tries in (("'s", 's', ['']), ('ies', 's', ['y']), ('ied', 'd', ['y']), ('es', 's', ['', 'e']), ('s', 's', ['']), ('ed', 'd', ['', 'e'])):
            if w.endswith(suf):
                b = w[:-len(suf)]
                for t in tries + ([] if suf != 'ed' else [None]):
                    s = b[:-1] if t is None else b + t; p = add.get(s) or D.get(s)
                    if p: return end(p, kind)
        if w == 'handprints': return end(D['handprint'], 's')
        if w == 'doorframe': return D['door'] + ' ' + D['frame']
        if w == 'witnesses': return end(D['witness'], 's')
        if w == 'tighter': return D['tight'] + (' ə ɹ' if lang == 'us' else ' ə')
    for _, _, who, _, text in lines():
        for w in re.findall(r"[a-z']+", text.lower()):
            w = w.strip("'")
            if not w: continue
            p = make(w)
            if p is None: miss.add(w)
            elif w not in D or w in add: add[w] = p
    if miss: print('no pronunciation for', sorted(miss))
    out = f'{LAB}/lexicon-{lang}.txt'; D.update(add)
    with open(out, 'w', encoding='utf8', newline='\n') as f: f.writelines(f'{w} {p}\n' for w, p in D.items())
    return out

def voices():
    V = np.fromfile(f'{K}/voices.bin', dtype=np.float32).reshape(-1, 510, 256).copy(); base = V.copy()
    for p in P.values():
        if 'mix' in p: V[p['slot']] = sum(w * base[NAMES.index(n)] for n, w in p['mix'].items())
    out = f'{LAB}/voices-{LANG}.bin'; V.tofile(out); return out

os.makedirs(LAB, exist_ok=True)
rel = lambda p: os.path.relpath(p).replace('\\', '/')
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=rel(f'{K}/model.onnx'), voices=rel(voices()), tokens=rel(f'{K}/tokens.txt'), data_dir=rel(f'{K}/espeak-ng-data'), lexicon=rel(lexicon(LANG))), num_threads=int(os.environ.get('THREADS', 3))), max_num_sentences=1))
hp = lambda f, o=2: butter(o, f, 'hp', fs=SR, output='sos')
rng = np.random.default_rng(5); n = int(SR * 1.9); t = np.arange(n) / SR; IR = rng.standard_normal(n) * np.exp(-t * 3.4) * np.minimum(1, t / .012); IR = sosfilt(butter(2, [260, 3800], 'bp', fs=SR, output='sos'), IR); IR /= np.sqrt((IR ** 2).sum())
def shift(x, semis):
    if not semis: return x
    q = Fraction(2 ** (-semis / 12)).limit_denominator(60); return resample_poly(x, q.numerator, q.denominator)
def loud(x):
    """Gated loudness in dB, close enough to LUFS for speech."""
    y = sosfilt(hp(100), x); w = int(SR * .4); e = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, max(1, len(y) - w // 2), w // 4)]); e = e[e > 1e-7]
    return -99 if not len(e) else 10 * np.log10(np.mean(e[e > np.mean(e) * .1]))
def bell(x, f, q, db):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; a = np.sin(w) / (2 * q); b = np.array([1 + a * A, -2 * np.cos(w), 1 - a * A]); c = np.array([1 + a / A, -2 * np.cos(w), 1 - a / A]); return sosfilt(np.array([[*(b / c[0]), *(c / c[0])]]), x)
def finish(x, fx, gain, clear=0):
    if clear: x = bell(bell(bell(x, 230, .9, -4), 2900, .8, 6), 5200, .9, 4)  # a deep voice needs help with its consonants
    x = sosfiltfilt(hp(70), x); a = np.abs(x); k = np.convolve(a, np.ones(240) / 240, 'same'); on = np.where(k > max(k.max() * .02, 1e-4))[0]; x = x[max(0, on[0] - 700):on[-1] + 2200]
    x[:160] *= np.linspace(0, 1, 160); x[-900:] *= np.linspace(1, 0, 900)
    if fx: pre = np.concatenate([x, np.zeros(int(SR * 1.3))]); wet = fftconvolve(pre, IR)[:len(pre)]; wet *= np.sqrt(np.mean(pre ** 2)) / (np.sqrt(np.mean(wet ** 2)) + 1e-9); d = int(SR * .021); dub = np.concatenate([np.zeros(d), pre[:-d]]); x = pre * .88 + dub * .12 + wet * .3; x[-6000:] *= np.linspace(1, 0, 6000)
    # gentle levelling so quiet words survive under the music
    e = np.sqrt(np.convolve(x ** 2, np.ones(1200) / 1200, 'same')) + 1e-6; ref = np.sqrt(np.mean(x ** 2)); g = np.where(e > ref, (e / ref) ** -.35, 1); g = np.convolve(g, np.ones(600) / 600, 'same'); x = x * g
    x *= 10 ** ((-19 + gain * .6 - loud(x)) / 20); over = np.abs(x) > .7; x = np.where(over, np.sign(x) * (.7 + .22 * np.tanh((np.abs(x) - .7) / .22)), x); return x

made = 0; t0 = time.time(); secs = 0; log = {}
for pack, id, who, mood, text in lines():
    if ONLY and pack not in ONLY: continue
    p = P[who]; name = p.get('as', who); p = P[name]
    if p['lang'] != LANG: continue
    sp, st, gain = MOOD[mood]; semis = p['semis'] + st; fx = p.get('fx') or (mood == 'far' and 'far'); key = hashlib.sha1(json.dumps([text, mood, name, {k: v for k, v in p.items() if k != 'tone'}, 5 if fx else 4], sort_keys=True).encode()).hexdigest()[:10]
    out = f'{ROOT}/media/voice/{pack}/{id}.mp3'; tag = f'{LAB}/{pack}/{id}.json'; os.makedirs(os.path.dirname(out), exist_ok=True); os.makedirs(os.path.dirname(tag), exist_ok=True)
    if os.path.exists(out) and os.path.exists(tag) and json.load(open(tag))['key'] == key: continue
    say = re.sub(r'(\w)\. \.', r'\1.', text); a = tts.generate(say, sid=p['slot'], speed=p['speed'] * sp / 2 ** (semis / 12)); x = np.asarray(a.samples, dtype=np.float64)
    if a.sample_rate != SR or len(x) < 2000: print('BAD', pack, id, len(x)); continue
    pace = len(text.split()) / (len(x) / SR)
    if pace > 4.3 and len(text.split()) > 3: x = np.asarray(tts.generate(say, sid=p['slot'], speed=p['speed'] * sp * 3.9 / pace / 2 ** (semis / 12)).samples, dtype=np.float64)  # nobody gabbles
    x = finish(shift(x, semis), fx, gain, p.get('clear')); wav = f'{LAB}/{pack}/{id}.wav'; sf.write(wav, x, SR, subtype='PCM_16')
    if not FF: sf.write(out, x, SR, format='MP3', subtype='MPEG_LAYER_III', compression_level=.72, bitrate_mode='CONSTANT')
    else: subprocess.run([FF, '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '40k', '-ac', '1', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', out], check=True)
    json.dump({'key': key, 'secs': round(len(x) / SR, 2)}, open(tag, 'w')); made += 1; secs += len(x) / SR
    if made % 25 == 0: print(f'{made} lines, {secs:.0f}s of speech in {time.time() - t0:.0f}s', flush=True)
print(f'done: {made} lines, {secs:.0f}s of speech in {time.time() - t0:.0f}s')

"""Master the short recorded effects. python tools/audio/sfx.py <folder with the CC0 downloads> <vsco folder>
Trims to the first strike, sets a common loudness for each family, and writes media/sfx/<name>.mp3 (mono)."""
import sys, os, glob, subprocess, tempfile, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
O, V = sys.argv[1], sys.argv[2]; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); FF = os.environ['FFMPEG']; SR = 44100
files = {os.path.basename(f): f for r in (O, V) for f in glob.glob(r + '/**/*.*', recursive=True)}
# name: (source, seconds kept, peak in dB, low cut, playback ratio, start offset or None to find the strike)
T = {
 'body1': ('hit_03.ogg', .4, -3, 60, 1, None), 'body2': ('hit_04.ogg', .42, -3, 60, 1, None), 'body3': ('qubodupImpactMeat01.ogg', .5, -2, 50, .9, None), 'body4': ('qubodupImpactMeat02.ogg', .5, -2, 50, .9, None), 'slap1': ('hit_01.ogg', .27, -4, 90, 1, None), 'slap2': ('hit_02.ogg', .32, -4, 90, 1, None),
 'slam1': ('slam_02.ogg', .6, -3, 40, 1, None), 'slam2': ('slam_03.ogg', .55, -3, 40, 1, None), 'slam3': ('slam_06.ogg', .45, -3, 40, 1, None), 'metal1': ('metal_02.ogg', .29, -4, 200, 1, None), 'metal2': ('metal_11.ogg', .4, -4, 200, 1, None), 'metal3': ('metal_06.ogg', .6, -4, 160, 1, None), 'metal4': ('qubodupImpactMetal.ogg', .5, -3, 80, 1, None), 'metal5': ('metal_08.ogg', .8, -3, 60, 1, None),
 'glass1': ('glass_04.ogg', .9, -4, 200, 1, None), 'glass2': ('glass_05.ogg', 1, -4, 200, 1, None), 'glass3': ('glass_01.ogg', .39, -4, 300, 1, None), 'stone1': ('qubodupImpactStone.ogg', .5, -2, 30, 1, None), 'stone2': ('other_07.ogg', .5, -2, 30, .9, None), 'drum': ('BDrumNewhit_v7_rr1_Sum.wav', 1.6, -2, 28, 1, None), 'gong': ('gongHit_mf.wav', 3, -4, 40, 1, None),
 'boom': ('explosion.ogg', .56, -2, 30, .7, None), 'whip': ('other_06.ogg', .23, -4, 300, 1, None), 'swell': ('susCymb1-cresc-Short_v1.wav', 1.6, -5, 200, 1, 0), 'wood1': ('qubodupImpactWood.ogg', .45, -2, 60, 1, None), 'wood2': ('wooden_01.ogg', .37, -2, 60, 1, None), 'foot1': ('wooden_02.ogg', .3, -4, 80, .8, None), 'foot2': ('wooden_03.ogg', .3, -4, 80, .8, None), 'foot3': ('other_05.ogg', .3, -4, 80, .8, None),
 'paper1': ('paper_01.ogg', .42, -6, 300, 1, 0), 'paper2': ('paper_02.ogg', .55, -6, 200, 1, 0), 'door': ('door_close_03.ogg', .42, -3, 40, .8, None), 'latch1': ('switch_01.ogg', .23, -4, 80, 1, None), 'latch2': ('switch_02.ogg', .46, -4, 80, 1, None), 'pot1': ('pot_01.ogg', .41, -4, 60, 1, None), 'pot2': ('dishes_03.ogg', .7, -6, 200, 1, 0), 'splash1': ('splash_01.ogg', .74, -5, 150, 1, 0), 'splash2': ('splash_02.ogg', .65, -5, 150, 1, 0), 'engine1': ('machine_01.ogg', 1, -5, 50, .7, 0), 'engine2': ('machine_02.ogg', 1, -5, 50, .7, 0)
}
os.makedirs(f'{ROOT}/media/sfx', exist_ok=True); tot = 0
for k, (src, secs, db, cut, rate, at) in T.items():
    x, sr = sf.read(files[src]); x = x.mean(1) if x.ndim > 1 else x; x = resample_poly(x, SR, int(sr * rate)) if sr * rate != SR else x; x = sosfilt(butter(2, cut, 'hp', fs=SR, output='sos'), x)
    a = np.abs(x); i = int(np.argmax(a > a.max() * .18)) if at is None else int(at * SR); i = max(0, i - 60); x = x[i:i + int(secs / rate * SR)].copy(); n = len(x); x[:44] *= np.linspace(0, 1, 44); f = max(400, int(n * .35)); x[-f:] *= np.linspace(1, 0, f) ** 1.6; x *= 10 ** (db / 20) / np.abs(x).max()
    w = tempfile.mktemp('.wav'); sf.write(w, x, SR, subtype='PCM_16'); out = f'{ROOT}/media/sfx/{k}.mp3'; subprocess.run([FF, '-y', '-loglevel', 'error', '-i', w, '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', out], check=True); os.remove(w); s = os.path.getsize(out); tot += s
    print(f'{k:8} {src:34} {n / SR:.2f}s rms {20 * np.log10(np.sqrt(np.mean(x ** 2))):.1f} dB {s} B')
print('total', tot // 1024, 'KB')

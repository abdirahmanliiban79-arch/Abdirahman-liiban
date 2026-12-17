"""Builds music + SFX bed synced to build/timing.json, then mixes with the voiceover.
Everything is synthesized here (no third-party samples), so it is free to use.
Usage: python3 audio.py
"""
import json, os, subprocess, wave
import numpy as np

DIR = os.path.dirname(os.path.abspath(__file__))
SR = 44100
tm = json.load(open(os.path.join(DIR, 'build/timing.json')))
DUR = tm['duration'] + 0.3
N = int(DUR * SR)
rng = np.random.default_rng(7)

def env(n, a, d, curve=6.0):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0) * np.exp(-curve * np.maximum(t - a, 0) / max(d, 1e-4))
    return e

def lowpass(x, k):
    # one-pole lowpass, k in (0,1): smaller = darker
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y

def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    j = min(len(buf), i + len(sig))
    buf[max(i, 0):j] += gain * sig[max(0, -i):j - i]

# ---------------- MUSIC (steady, 122 BPM, minor) ----------------
BPM = 122; beat = 60 / BPM; bar = 4 * beat
music = np.zeros(N)

def kick():
    n = int(.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .25, 5)

def hat(open_=False):
    n = int((.18 if open_ else .05) * SR)
    s = rng.standard_normal(n); s = s - lowpass(s, .3)
    return s * env(n, .001, .12 if open_ else .03, 6) * .5

def clap():
    n = int(.2 * SR); s = rng.standard_normal(n); s = s - lowpass(s, .15)
    return s * env(n, .002, .12, 7) * .6

def bass(freq, length):
    n = int(length * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * freq * t)) * .5 + np.sin(2 * np.pi * freq * t) * .6
    s = lowpass(s, .06)
    return s * env(n, .005, length, 3)

def pluck(freq, length=.22):
    n = int(length * SR); t = np.arange(n) / SR
    s = (2 * ((freq * t) % 1) - 1) * .4 + np.sin(2 * np.pi * freq * 2 * t) * .2
    s = lowpass(s, .18)
    return s * env(n, .002, length, 5)

def pad(freqs, length):
    n = int(length * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t) * .4) for f in freqs) / len(freqs)
    a = np.minimum(t / .8, 1) * np.minimum((length - t) / .8, 1)
    return s * np.clip(a, 0, 1)

# A minor - F - C - G
prog = [(55.0, [220, 261.6, 329.6]), (43.65, [174.6, 220, 261.6]), (65.41, [261.6, 329.6, 392]), (49.0, [196, 246.9, 293.7])]
arp_steps = [0, 2, 1, 2, 0, 2, 1, 2]
K, HC, HO, CL = kick(), hat(), hat(True), clap()
nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar; root, chord = prog[b % 4]
    add(music, pad([f / 2 for f in chord], bar), t0, .10)
    for q in range(4):
        tq = t0 + q * beat
        add(music, K, tq, .55)
        add(music, HO if q % 2 else HC, tq + beat / 2, .16)
        if q in (1, 3): add(music, CL, tq, .22)
        add(music, bass(root, beat * .45), tq + beat / 2, .30)
    for s in range(8):
        add(music, pluck(chord[arp_steps[s]] * 2), t0 + s * beat / 2, .07)

# intro: no kick for first 0.0s (start immediately, energy from frame 1); drops = silence + filtered
for a, b in tm['drops']:
    i0, i1 = int(a * SR), int(b * SR)
    fade_len = int(.05 * SR)
    music[i0:i1] *= 0.0
    music[i1:i1 + fade_len] *= np.linspace(0, 1, fade_len)
# ending fade
fl = int(1.2 * SR); music[-fl:] *= np.linspace(1, 0, fl)

# ---------------- SFX ----------------
sfx = np.zeros(N)

def s_whoosh():
    n = int(.45 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n)
    k = np.linspace(.02, .35, n) ** 1.5
    y = np.empty(n); acc = 0.0
    for i in range(n): acc += k[i] * (s[i] - acc); y[i] = acc
    return y * np.sin(np.pi * t / t[-1]) ** 2 * 1.4

def s_pop():
    n = int(.12 * SR); t = np.arange(n) / SR
    f = 300 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .06, 6) * .7

def s_tick():
    n = int(.06 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1800 * t) * env(n, .0005, .02, 8) * .5

def s_tap():
    return s_tick() * 1.2 + np.pad(s_pop(), (0, 0))[:len(s_tick())] * .3

def s_boom():
    n = int(1.1 * SR); t = np.arange(n) / SR
    f = 38 + 70 * np.exp(-t * 8)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .8, 3.5)
    nz = lowpass(rng.standard_normal(n), .05) * env(n, .001, .3, 6) * 2
    return (sub + nz) * .9

def s_glitch():
    n = int(.25 * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * (200 + 1800 * rng.random()) * t)) * (rng.random(n) > .5)
    gate = (np.floor(t * 60) % 2)
    return s * gate * env(n, .001, .2, 4) * .25

def s_cash():
    n = int(.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318 * t) + .6 * np.sin(2 * np.pi * 1760 * t)) * env(n, .002, .35, 5) * .35

def s_ding():
    n = int(.7 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 880 * t) + .5 * np.sin(2 * np.pi * 1320 * t) + .25 * np.sin(2 * np.pi * 2640 * t)) * env(n, .002, .5, 4) * .3

def s_alarm():
    n = int(.6 * SR); t = np.arange(n) / SR
    f = np.where((t * 8) % 1 < .5, 880, 660)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return lowpass(s, .2) * env(n, .005, .5, 3) * .22

def s_buzz():
    n = int(.45 * SR); t = np.arange(n) / SR
    s = (2 * ((110 * t) % 1) - 1) + (2 * ((116 * t) % 1) - 1)
    return lowpass(s, .25) * env(n, .003, .4, 3) * .35

def s_type():
    out = np.zeros(int(1.1 * SR))
    for k in range(12):
        add(out, s_tick() * (.6 + .4 * rng.random()), k * .085 + rng.random() * .02, .7)
    return out

def s_sparkle():
    out = np.zeros(int(.8 * SR))
    for k, f in enumerate([1568, 2093, 2637, 3136]):
        n = int(.4 * SR); t = np.arange(n) / SR
        add(out, np.sin(2 * np.pi * f * t) * env(n, .001, .3, 6) * .18, k * .06)
    return out

LIB = dict(whoosh=s_whoosh(), pop=s_pop(), tick=s_tick(), tap=s_tap(), boom=s_boom(), glitch=s_glitch(), cash=s_cash(),
           ding=s_ding(), alarm=s_alarm(), buzz=s_buzz(), type=s_type(), sparkle=s_sparkle())
for e in tm['sfx']:
    snd = LIB[e['type']]
    lead = .12 if e['type'] == 'whoosh' else 0  # whoosh peaks on the cut
    add(sfx, snd, e['t'] - lead, e.get('gain', 1))

def norm(x, peak):
    m = np.max(np.abs(x)) or 1
    return x / m * peak

music = norm(music, .9); sfx = norm(sfx, .9)

def write(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

os.makedirs(os.path.join(DIR, 'build'), exist_ok=True)
write(os.path.join(DIR, 'build/music.wav'), music)
write(os.path.join(DIR, 'build/sfx.wav'), sfx)

# mix: voice up front, music ducked under voice (sidechain), sfx at about half the voice
cmd = ['ffmpeg', '-y', '-loglevel', 'error',
       '-i', os.path.join(DIR, 'assets/vo.wav'),
       '-i', os.path.join(DIR, 'build/music.wav'),
       '-i', os.path.join(DIR, 'build/sfx.wav'),
       '-filter_complex',
       '[0:a]aformat=sample_rates=44100:channel_layouts=mono,loudnorm=I=-16:TP=-1.5:LRA=7,asplit=2[v][vsc];'
       '[1:a]volume=0.30[m];'
       '[m][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=300[md];'
       '[2:a]volume=0.42[s];'
       '[v][md][s]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95[out]',
       '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(DIR, 'build/mix.wav')]
subprocess.run(cmd, check=True)
print('audio done', round(DUR, 2), 's')

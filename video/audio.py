"""Builds music + SFX bed synced to build/timing.json, then mixes with the voiceover.
Everything is synthesized here (no third-party samples), so it is free to use.
Usage: python3 audio.py ep1
"""
import json, os, subprocess, sys, wave
import numpy as np

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[1])
SR = 44100
tm = json.load(open(os.path.join(DIR, 'build/timing.json')))
DUR = tm['duration'] + 0.3
N = int(DUR * SR)
EPN = int(''.join(c for c in sys.argv[1] if c.isdigit()) or 0)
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

STYLE = tm.get('style', 'neon')

def marimba(freq, length=.35):
    n = int(length * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + .35 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 40)
    return s * env(n, .001, length, 7)

def snap():
    n = int(.08 * SR); s = rng.standard_normal(n); s = s - lowpass(s, .5)
    return s * env(n, .0005, .03, 7) * .7

def soft_kick():
    n = int(.25 * SR); t = np.arange(n) / SR
    f = 60 + 40 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .18, 6)

def drone(freqs, length):
    n = int(length * SR); t = np.arange(n) / SR
    s = sum((2 * ((f * t + .13 * k) % 1) - 1) for k, f in enumerate(freqs)) / len(freqs)
    s = lowpass(s, .02)
    a = np.minimum(t / 1.5, 1) * np.minimum((length - t) / 1.5, 1)
    return s * np.clip(a, 0, 1)

def taiko():
    n = int(1.4 * SR); t = np.arange(n) / SR
    f = 45 + 55 * np.exp(-t * 12)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .004, 1.0, 3)
    skin = lowpass(rng.standard_normal(n), .08) * env(n, .001, .15, 7) * 1.5
    return body + skin

nbars = None
if STYLE == 'chat':
    # light and bouncy: major, 104 BPM, marimba + snaps + soft kick
    BPM = 104; beat = 60 / BPM; bar = 4 * beat
    prog = [(65.41, [261.6, 329.6, 392.0]), (49.0, [196.0, 246.9, 293.7]), (55.0, [220.0, 261.6, 329.6]), (43.65, [174.6, 220.0, 261.6])]
    pat = [0, 2, 1, 2, 0, 1, 2, 1]
    SK, SN = soft_kick(), snap()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, pad(chord, bar), t0, .05)
        for q in range(4):
            tq = t0 + q * beat
            if q in (0, 2): add(music, SK, tq, .45)
            if q in (1, 3): add(music, SN, tq, .35)
            add(music, marimba(root * 2, beat * .9), tq, .18)
        for st in range(8):
            if rng.random() < .85: add(music, marimba(chord[pat[st]] * 2), t0 + st * beat / 2, .12)
elif STYLE == 'cinema':
    # dark trailer bed: 80 BPM, low drone, sub pulse, clock ticks, a big hit every 2 bars
    BPM = 80; beat = 60 / BPM; bar = 4 * beat
    prog = [(41.2, [82.4, 123.5, 164.8]), (43.65, [87.3, 130.8, 174.6]), (36.71, [73.4, 110.0, 146.8]), (41.2, [82.4, 123.5, 155.6])]
    TK, HC = taiko(), hat()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, drone(chord, bar), t0, .22)
        add(music, pad([f * 2 for f in chord], bar), t0, .06)
        if b % 2 == 0: add(music, TK, t0, .55)
        for e in range(8):
            add(music, HC, t0 + e * beat / 2, .10 if e % 2 else .16)
        for q in range(4):
            add(music, bass(root, beat * .3), t0 + q * beat, .22)
elif STYLE == 'terminal':
    # dark synth: 124 BPM, square-wave arps, tight hats, minor
    BPM = 124; beat = 60 / BPM; bar = 4 * beat
    prog = [(55.0, [220.0, 261.6, 329.6]), (46.25, [185.0, 220.0, 277.2]), (41.2, [164.8, 196.0, 246.9]), (49.0, [196.0, 246.9, 293.7])]
    def sq(freq, length):
        n = int(length * SR); t = np.arange(n) / SR
        return lowpass(np.sign(np.sin(2 * np.pi * freq * t)), .12) * env(n, .002, length, 6)
    K, HC = kick(), hat()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, pad(chord, bar), t0, .05)
        for q in range(4):
            add(music, K, t0 + q * beat, .45)
            add(music, bass(root, beat * .4), t0 + q * beat + beat / 2, .28)
        for e in range(16):
            add(music, HC, t0 + e * beat / 4, .09 if e % 2 else .14)
            add(music, sq(chord[(e * 2) % 3] * (2 if e % 4 < 2 else 4), beat / 4 * .9), t0 + e * beat / 4, .06)
elif STYLE == 'travel':
    # sunny: 112 BPM, plucked guitar (Karplus-Strong), shaker, warm bass, major
    BPM = 112; beat = 60 / BPM; bar = 4 * beat
    prog = [(73.42, [293.7, 370.0, 440.0]), (55.0, [220.0, 277.2, 329.6]), (61.74, [246.9, 293.7, 370.0]), (49.0, [196.0, 246.9, 293.7])]
    def ks(freq, length=.6):
        n = int(length * SR); per = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, per); out = np.empty(n)
        for i in range(n):
            out[i] = buf[i % per]; buf[i % per] = .996 * .5 * (buf[i % per] + buf[(i + 1) % per])
        return out * env(n, .001, length, 2)
    PL = {}
    def pl(f):
        k = round(f, 1)
        if k not in PL: PL[k] = ks(f)
        return PL[k]
    def shaker():
        n = int(.09 * SR); x = rng.standard_normal(n); x = x - lowpass(x, .6)
        return x * env(n, .02, .05, 5) * .5
    SH, SK = shaker(), soft_kick()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        for q in range(4):
            tq = t0 + q * beat
            add(music, SK, tq, .4 if q in (0, 2) else .2)
            add(music, bass(root, beat * .7), tq, .22)
        for e in range(8):
            add(music, SH, t0 + e * beat / 2, .25 if e % 2 else .15)
            if e in (0, 3, 4, 6): add(music, pl(chord[e % 3]), t0 + e * beat / 2, .16)
        for i, f in enumerate(chord):  # strum on beat 1
            add(music, pl(f / 2), t0 + i * .018, .10)
elif STYLE == 'blueprint':
    # airy ambient: 92 BPM, glassy pads, soft pulse, sparkle bells
    BPM = 92; beat = 60 / BPM; bar = 4 * beat
    prog = [(65.41, [261.6, 329.6, 392.0, 493.9]), (55.0, [220.0, 261.6, 329.6, 392.0]), (43.65, [174.6, 220.0, 261.6, 329.6]), (49.0, [196.0, 246.9, 293.7, 392.0])]
    SK = soft_kick()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, pad(chord, bar + .5), t0, .12)
        for q in range(4):
            add(music, SK, t0 + q * beat, .35)
            add(music, bass(root, beat * .8), t0 + q * beat, .16)
        for e in range(8):
            f = chord[(e * 3) % 4] * 4
            n = int(.5 * SR); tt = np.arange(n) / SR
            add(music, np.sin(2 * np.pi * f * tt) * env(n, .002, .4, 5), t0 + e * beat / 2, .05)
elif STYLE == 'editor':
    # late-night coding lo-fi: 84 BPM, electric-piano 7th chords with tremolo, rim clicks, round sub bass
    BPM = 84; beat = 60 / BPM; bar = 4 * beat
    prog = [(43.65, [174.6, 220.0, 261.6, 329.6]), (55.0, [220.0, 261.6, 329.6, 392.0]), (36.71, [146.8, 174.6, 220.0, 261.6]), (49.0, [196.0, 246.9, 293.7, 349.2])]
    def epiano(freqs, length):
        n = int(length * SR); t = np.arange(n) / SR
        s = sum(np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) for f in freqs) / len(freqs)
        return s * (1 + .25 * np.sin(2 * np.pi * 4.5 * t)) * env(n, .005, length, 2.5)
    def rim():
        n = int(.06 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1700 * t) + .5 * rng.standard_normal(n)) * env(n, .0005, .03, 8) * .5
    SK, RM, HC = soft_kick(), rim(), hat()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, epiano(chord, beat * 2.2), t0, .16)
        add(music, epiano(chord, beat * 1.6), t0 + beat * 2.5, .10)
        for q in range(4):
            tq = t0 + q * beat
            if q in (0, 2): add(music, SK, tq + (beat * .5 if q == 2 and b % 2 else 0), .45)
            if q in (1, 3): add(music, RM, tq, .30)
            add(music, bass(root, beat * .8), tq, .20 if q % 2 == 0 else .12)
        for e in range(8):
            add(music, HC, t0 + e * beat / 2 + (beat * .08 if e % 2 else 0), .07 if e % 2 else .10)
elif STYLE in ('chalk', 'sketch'):
    # hype classroom bounce: 126 BPM, four-on-the-floor kick, claps, off-beat open hats, bright major plucks + bass
    BPM = 126; beat = 60 / BPM; bar = 4 * beat
    prog = [(65.41, [261.6, 329.6, 392.0]), (49.0, [196.0, 246.9, 293.7]), (55.0, [220.0, 261.6, 329.6]), (43.65, [174.6, 220.0, 261.6])]
    arp = [0, 1, 2, 1, 2, 0, 1, 2]
    K, HC, HO, CL = kick(), hat(), hat(True), clap()
    nbars = int(DUR / bar) + 1
    for b in range(nbars):
        t0 = b * bar; root, chord = prog[b % 4]
        add(music, pad(chord, bar), t0, .06)
        for q in range(4):
            tq = t0 + q * beat
            add(music, K, tq, .55)
            add(music, HO, tq + beat / 2, .14)
            add(music, HC, tq + beat / 4, .06); add(music, HC, tq + 3 * beat / 4, .06)
            if q in (1, 3): add(music, CL, tq, .26)
            add(music, bass(root, beat * .4), tq + beat / 2, .30)
        for e in range(8):
            add(music, pluck(chord[arp[e]] * 2, .18), t0 + e * beat / 2, .09)
            if b % 2 and e in (6, 7): add(music, pluck(chord[2] * 4, .12), t0 + e * beat / 2 + beat / 4, .05)
else:
    # A minor - F - C - G
    prog = [(55.0, [220, 261.6, 329.6]), (43.65, [174.6, 220, 261.6]), (65.41, [261.6, 329.6, 392]), (49.0, [196, 246.9, 293.7])]
    SHIFT = 2 ** ([0, 2, -2, 3, 0, -3, 1][EPN % 7] / 12)
    prog = [(r * SHIFT, [f * SHIFT for f in ch]) for r, ch in prog]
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

def s_pop2():
    n = int(.18 * SR); t = np.arange(n) / SR
    f = 520 + 600 * (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .1, 5) * .5

def s_thud():
    n = int(.4 * SR); t = np.arange(n) / SR
    f = 70 + 80 * np.exp(-t * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .25, 5) * .8

def s_riser():
    n = int(.6 * SR); t = np.arange(n) / SR
    s = lowpass(rng.standard_normal(n), .08) * (t / t[-1]) ** 2
    hit = np.zeros(n); m = int(.15 * SR); hit[-m:] = np.sin(2 * np.pi * 55 * np.arange(m) / SR) * np.linspace(1, 0, m)
    return (s * 1.6 + hit * .6)

def s_scribble():
    # chalk scratching on a board: bright noise in short strokes
    n = int(.55 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lowpass(x, .35)
    strokes = (np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 3 * t)) > -.2).astype(float)
    strokes = lowpass(strokes, .01)
    return x * strokes * np.sin(np.pi * t / t[-1]) * .45

def s_chalk():
    # chalk tap on the board
    n = int(.09 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lowpass(x, .25)
    return (x * .6 + np.sin(2 * np.pi * 900 * t) * .5) * env(n, .0005, .03, 8) * .8

def s_erase():
    # felt eraser swipe: soft filtered noise swell
    n = int(.42 * SR); t = np.arange(n) / SR
    x = lowpass(rng.standard_normal(n), .12)
    return x * np.sin(np.pi * t / t[-1]) ** 1.5 * (1 + .3 * np.sin(2 * np.pi * 18 * t)) * 1.6

LIB = dict(scribble=s_scribble(), chalk=s_chalk(), erase=s_erase(), pop2=s_pop2(), thud=s_thud(), riser=s_riser(), whoosh=s_whoosh(), pop=s_pop(), tick=s_tick(), tap=s_tap(), boom=s_boom(), glitch=s_glitch(), cash=s_cash(),
           ding=s_ding(), alarm=s_alarm(), buzz=s_buzz(), type=s_type(), sparkle=s_sparkle())
SWAP = {'chat': {'whoosh': 'pop2', 'boom': 'thud'}, 'cinema': {'whoosh': 'riser', 'pop': 'tick'}, 'terminal': {'whoosh': 'glitch', 'pop': 'tick'}, 'travel': {'whoosh': 'pop2', 'boom': 'thud'}, 'blueprint': {'whoosh': 'sparkle'}, 'editor': {'whoosh': 'type'}, 'chalk': {'whoosh': 'erase'}, 'sketch': {'chalk': 'pop'}}.get(STYLE, {})
for e in tm['sfx']:
    kind = SWAP.get(e['type'], e['type']); snd = LIB[kind]
    lead = {'whoosh': .12, 'riser': .5}.get(kind, 0)  # whoosh/riser peak on the cut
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
       '-i', os.path.join(DIR, 'vo.wav'),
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

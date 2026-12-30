"""Sound for story reels, all synthesized in code (no copyrighted music).

Music follows the story: the setup groove, a dropout on the "But" line, a brighter groove for the payoff.
Every cue from the picture (whip, pop, tick, scratch, impact...) gets a sound effect.
The narrator stays on top: SFX ~0.35 ducking 40% under speech, music ~0.13 ducking 70%,
and the 1.5-4 kHz voice band is carved out of the bed while the narrator talks.
Writes build/mix.wav and build/mix_nomusic.wav (48 kHz stereo).
"""
import json, os, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
import soundtrack as st   # tools/soundtrack.py: marimba groove + basic sfx

SR = st.SR   # 44100

def db(x): return 10 ** (x / 20)
def rms(x): return float(np.sqrt(np.mean(x ** 2)) + 1e-12)

def load_voice(path):
    sr, a = wavfile.read(path)
    a = a.astype(np.float32); a /= (32768.0 if a.dtype != np.float32 and np.abs(a).max() > 1.5 else 1.0)
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        from math import gcd
        g = gcd(sr, SR); a = resample_poly(a, SR // g, sr // g).astype(np.float32)
    return a

def env_follow(x, att=.018, rel=.65):
    a = np.abs(x); out = np.zeros_like(a); ka, kr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = 0.0
    # decimate for speed, then upsample
    step = 64; a2 = a[::step]; o2 = np.zeros_like(a2); ka, kr = ka ** step, kr ** step
    for i, v in enumerate(a2):
        y = ka * y + (1 - ka) * v if v > y else kr * y + (1 - kr) * v; o2[i] = y
    return np.interp(np.arange(len(a)), np.arange(len(a2)) * step, o2)

def sfx(kind):
    n = lambda d: int(d * SR); t = lambda d: np.arange(n(d)) / SR
    if kind == "scratch":    # record scratch: the "But" moment
        tt = t(.42); f = 900 * np.exp(-tt * 6) + 120
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + st.noise_burst(.42, 600, 3000, .2)[:len(tt)] * .6
        return .7 * s * np.minimum(1, tt / .01) * np.exp(-tt / .25)
    if kind == "impact":
        k = st.kick(); nb = st.noise_burst(.3, 200, 2500, .08); s = np.zeros(max(len(k), len(nb))); s[:len(k)] += k; s[:len(nb)] += .6 * nb; return .9 * s
    if kind == "boing":
        tt = t(.5); f = 220 + 160 * np.sin(tt * 38) * np.exp(-tt * 5); return .5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .25)
    if kind == "sparkle":
        s = np.zeros(n(.9))
        for k, fr in enumerate([2093, 2637, 3136, 4186]): m = st.marimba(fr, .5, .5); i = n(.07 * k); s[i:i + len(m)] += m[:len(s) - i]
        return .35 * s
    if kind == "lap":        # a wet little lick: short band-passed click with a quick pitch drop
        tt = t(.09); f = 1800 * np.exp(-tt * 30) + 500
        s = .5 * np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * st.noise_burst(.09, 1500, 4500, .03)[:len(tt)]
        return .55 * s * np.minimum(1, tt / .004) * np.exp(-tt / .03)
    if kind == "gurgle":     # tummy trouble: a low wobbling bubble run
        tt = t(.8); f = 140 + 70 * np.sin(tt * 23) + 40 * np.sin(tt * 61)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.55 + .45 * np.sin(tt * 37))
        return .6 * s * np.minimum(1, tt / .03) * np.exp(-tt / .45)
    if kind == "mrrp":       # Matata's signature: a short rising-falling trill, the same in every reel
        tt = t(.34); f = 520 + 380 * np.sin(np.clip(tt / .34, 0, 1) * np.pi) ** .7
        trill = .75 + .25 * np.sin(2 * np.pi * 28 * tt)
        s = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .35 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * trill
        return .7 * s * np.minimum(1, tt / .015) * np.exp(-np.maximum(0, tt - .18) / .07)
    if kind == "whoosh":
        return st.sfx("whoosh")
    return st.sfx(kind)

def room(x):
    """small warm room: 12 ms pre-delay, 4 combs + 2 allpasses, RT60 ~0.43 s"""
    from scipy.signal import lfilter
    x = sosfilt(butter(2, 300, btype="high", fs=SR, output="sos"), np.concatenate([np.zeros(int(.012 * SR)), x])[:len(x)]); y = np.zeros_like(x)
    for ms in (25.3, 26.9, 29.0, 30.7):
        n = int(ms / 1000 * SR); a = np.zeros(n + 2); a[0] = 1; a[1] = -.35; a[n] = -.72 * .65; b = [1, -.35]; y += lfilter(b, a, x) / 4
    for ms in (12.6, 5.0):
        n = int(ms / 1000 * SR); b = np.zeros(n + 1); b[0] = -.5; b[n] = 1; a = np.zeros(n + 1); a[0] = 1; a[n] = -.5; y = lfilter(b, a, y)
    return y

def voice_eq(v):
    """phone-speaker narrator: high-pass 80 Hz, a little less mud at 300 Hz, a little more presence at 3 kHz"""
    v = sosfilt(butter(2, 80, btype="high", fs=SR, output="sos"), v)
    for f, g, q in ((300, -2, 1.0), (3000, 2, .9)):
        A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w); a0 = 1 + al / A
        v = sosfilt(np.array([[(1 + al * A) / a0, -2 * c / a0, (1 - al * A) / a0, 1, -2 * c / a0, (1 - al / A) / a0]]), v)
    return v

def music_bed(dur, mood, seed, but_span):
    """setup groove -> dropout on the "But" line -> brighter payoff groove"""
    a = st.track(dur + 1, mood, seed)[: int(dur * SR)]
    if not but_span: return a / (np.abs(a).max() + 1e-9)
    s0, s1 = but_span
    b = st.track(dur + 1, "bright", seed + 1)[: int(dur * SR)]
    t = np.arange(len(a)) / SR
    g_drop = np.clip(np.minimum((s0 - t) / .06, 1), 0, 1)                 # out at the scratch
    g_back = np.clip((t - s1) / .5, 0, 1)                                   # bright groove fades in after the "But" line
    out = a * g_drop * (t < s1) + b * g_back
    return out / (np.abs(out).max() + 1e-9)

def mix(reel, meta, offset, mood="chill", seed=7):
    dur = meta["dur"]; N = int(dur * SR)
    vo_path = os.path.join(reel, "audio", "vo.wav"); has_vo = os.path.exists(vo_path)
    voice = np.zeros(N, np.float32)
    if has_vo:
        v = voice_eq(load_voice(vo_path)); v *= db(-20) / rms(v[np.abs(v) > .01] if np.any(np.abs(v) > .01) else v)   # speech RMS ~ -20 dBFS
        i = int(offset * SR); voice[i:i + len(v)] = v[: N - i]
    but = next(((s["s"], s["e"]) for s in meta["spans"] if s["but"]), None)
    music = music_bed(dur, mood, seed, but)[:N]; music = np.pad(music, (0, N - len(music)))
    fx = np.zeros(N); last = {}
    for c in meta["cues"]:
        k, t0 = c["k"], float(c["t"])
        if t0 < 0 or t0 >= dur or t0 - last.get(k, -9) < .1: continue
        last[k] = t0; s = sfx(k); s = s / (np.abs(s).max() + 1e-9) * c.get("g", 1); i = int(t0 * SR); j = min(N, i + len(s)); fx[i:j] += s[: j - i]
    fx = fx + db(-10) * room(fx)                                           # every effect lives in the same small room
    # end card: the music resolves on its own, no voice
    t = np.arange(N) / SR
    if has_vo:
        e = env_follow(voice); sp = np.clip(e / (np.percentile(e[e > 1e-4], 70) if np.any(e > 1e-4) else 1), 0, 1)
        band = sosfilt(butter(2, [1500, 4000], btype="band", fs=SR, output="sos"), music)
        music = music - .8 * sp * band                                   # carve the voice band out of the bed
        music = music * db(-28) / rms(music) * (1 - .45 * sp)           # about 13 dB under the narrator (research: 10-15)
        fx = fx * .35 * db(-20) / max(rms(fx[np.abs(fx) > 1e-3]) if np.any(np.abs(fx) > 1e-3) else 1, 1e-9) * (1 - .4 * sp)
        endk = np.clip((t - meta["endStart"]) / .4, 0, 1); music *= 1 + 1.6 * endk   # music comes up for the end card
    else:
        music = music * db(-21) / rms(music); fx = fx * .6 * db(-18) / max(rms(fx[np.abs(fx) > 1e-3]) if np.any(np.abs(fx) > 1e-3) else 1, 1e-9)
    fade = np.clip((dur - t) / .45, 0, 1)                                 # loop point: quiet into frame 0
    full = (voice + music + fx) * fade; nom = (voice + fx) * fade
    for name, x in (("mix.wav", full), ("mix_nomusic.wav", nom)):
        x = np.tanh(1.2 * x) / np.tanh(1.2)
        x48 = resample_poly(x, 160, 147)
        st2 = np.stack([x48, x48], 1); st2 *= .89 / (np.abs(st2).max() + 1e-9)
        wavfile.write(os.path.join(reel, "build", name), 48000, (st2 * 32767).astype(np.int16))
    print(f"OK audio: {'narrator + ' if has_vo else 'no narrator yet, '}music ({mood}, seed {seed}{', dropout on the But' if but else ''}) + {len(meta['cues'])} sfx cues")

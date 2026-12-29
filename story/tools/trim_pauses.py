#!/usr/bin/env python3
"""Shorten long pauses inside the narrator take (never speeds up speech) and remap audio/words.json.
usage: python3 story/tools/trim_pauses.py posts/<reel> [--max .32] [--keep 9.9:.6]   (--keep t:len leaves a longer pause near time t)"""
import argparse, json, os, shutil, numpy as np
from scipy.io import wavfile
ap = argparse.ArgumentParser(); ap.add_argument("reel"); ap.add_argument("--max", type=float, default=.32); ap.add_argument("--keep", action="append", default=[]); ap.add_argument("--add", action="append", default=[], help="t:len, extra silence at original time t"); a = ap.parse_args()
d = os.path.join(a.reel, "audio"); wav, wj = os.path.join(d, "vo.wav"), os.path.join(d, "words.json")
for f in (wav, wj):
    if not os.path.exists(f + ".orig"): shutil.copy(f, f + ".orig")
sr, x = wavfile.read(wav + ".orig"); mono = (x if x.ndim == 1 else x.mean(1)).astype(float); words = json.load(open(wj + ".orig"))
h = int(.01 * sr); n = len(mono) // h; e = np.sqrt((mono[:n * h].reshape(n, h) ** 2).mean(1)); thr = np.percentile(e, 95) * .035
keep = [tuple(map(float, k.split(":"))) for k in a.keep]; cuts = []; i = 0
while i < n:
    if e[i] < thr:
        j = i
        while j < n and e[j] < thr: j += 1
        s, t = i * .01, j * .01; mx = next((l for (c, l) in keep if s - .3 <= c <= t + .3), a.max)
        if t - s > mx and i > 0 and j < n: cuts.append((s + mx * .55, t - mx * .45))
        i = j
    else: i += 1
out, pos = [], 0; f = int(.006 * sr)
for s, t in cuts:
    seg = x[pos:int(s * sr)].astype(float); r = np.linspace(1, 0, f); seg[-f:] = (seg[-f:].T * r).T if len(seg) > f else seg[-f:]; out.append(seg); pos = int(t * sr)
out.append(x[pos:].astype(float)); wavfile.write(wav, sr, np.concatenate(out).astype(x.dtype))
adds = [tuple(map(float, k.split(':'))) for k in a.add]
def m0(v):
    o = 0
    for s, t in cuts: o += max(0, min(v, t) - s) if v > s else 0
    return round(v - o, 3)
for t, l in adds:   # insert extra silence (a beat for the picture)
    y = np.concatenate(out); k = int(m0(t) * sr); out = [y[:k], np.zeros((int(l * sr),) + y.shape[1:]), y[k:]]
wavfile.write(wav, sr, np.concatenate(out).astype(x.dtype))
m = lambda v: round(m0(v) + sum(l for t, l in adds if v > t + .02), 3)
for w in words: w["s"], w["e"] = m(w["s"]), m(w["e"])
json.dump(words, open(wj, "w"), ensure_ascii=False, indent=1)
print(f"OK {len(cuts)} pauses trimmed: {len(x) / sr:.2f}s -> {sum(map(len, out)) / sr:.2f}s"); [print(f"  {s:.2f}-{t:.2f}") for s, t in cuts]

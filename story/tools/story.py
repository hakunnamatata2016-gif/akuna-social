#!/usr/bin/env python3
"""Akuna Matata "הידעתם?" story reels: build pipeline (run from the repo root).

  python3 story/tools/story.py new <slug>                 copy the template into posts/<slug>/
  python3 story/tools/story.py voice <reel> [--voice Charon] [--reuse]
                                                          narrator take + word timings (runs in the GitHub Action)
  python3 story/tools/story.py words <reel>               build/words.js from audio/words.json (or a timed draft)
  python3 story/tools/story.py stills <reel> [auto|1.5,4.2]  full-size stills + contact sheet, BEFORE any full render
  python3 story/tools/story.py render <reel> [--workers 3] [--only 2,5]
  python3 story/tools/story.py audio <reel> [--mood chill|bouncy|bright] [--seed N]
  python3 story/tools/story.py master <reel>              -14 LUFS / TP < -1.3 dBTP measured on the encoded file
  python3 story/tools/story.py build <reel> [...]         words -> render -> audio -> master
  python3 story/tools/story.py check <reel>               specs, loudness, caption sync (Whisper in the Action), sheets
Outputs in <reel>/: reel.mp4 (upload copy), reel_cover.jpg, reel_sheet.jpg; big files stay in build/ (not committed).
"""
import argparse, base64, json, os, re, shutil, subprocess, sys, time, glob
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENGINE = os.path.join(ROOT, "story", "engine", "web", "index.html")
TEMPLATE = os.path.join(ROOT, "story", "template")
CHROME = shutil.which("google-chrome") or shutil.which("chromium")
OFFSET = 0.2          # the voice starts 0.2 s in, so frame 0 is the silent hook picture
FPS = 30
NIKUD = re.compile(r"[\u0591-\u05C7]")

def sh(*a, **k):
    return subprocess.run(list(a), check=True, **k)

def reel_dir(r):
    p = os.path.abspath(r if os.path.isdir(r) else os.path.join(ROOT, "posts", r))
    if not os.path.isdir(p): sys.exit(f"no reel folder {p}")
    os.makedirs(os.path.join(p, "build"), exist_ok=True); os.makedirs(os.path.join(p, "audio"), exist_ok=True)
    return p

def script_lines(reel):
    return json.load(open(os.path.join(reel, "script.json"), encoding="utf-8"))

def tokens(line):
    """script words -> (caption text, is key word). *word* marks the key word of a line."""
    out = []
    for w in line.split():
        key = "*" in w
        out.append((w.replace("*", ""), key))
    return out

# ---------------------------------------------------------------- words
def cmd_words(reel, quiet=False):
    lines = script_lines(reel)
    wj = os.path.join(reel, "audio", "words.json")
    if os.path.exists(wj):
        words = json.load(open(wj, encoding="utf-8")); src = "voice"
        for w in words: w["s"] = round(w["s"] + OFFSET, 3); w["e"] = round(w["e"] + OFFSET, 3)
    else:
        # timed draft: a calm Hebrew storyteller pace, extra beat after the hook and after "אבל"
        words, t, src = [], OFFSET, "draft (no narrator yet)"
        for li, line in enumerate(lines):
            for w, key in tokens(line):
                d = 0.16 + 0.062 * len(NIKUD.sub("", w))
                words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "line": li, "key": key}); t += d + 0.04
            t += 0.32 + (0.45 if li == 0 or line.strip().startswith("אבל") else 0)
    for w in words: w["w"] = NIKUD.sub("", w["w"])
    js = "const WORDS=" + json.dumps(words, ensure_ascii=False) + ";\nwindow.WORDS_SRC=" + json.dumps(src) + ";"
    open(os.path.join(reel, "build", "words.js"), "w", encoding="utf-8").write(js)
    if not quiet:
        n = len(re.findall(r"\S+", " ".join(lines)))
        print(f"OK words.js from {src}: {len(words)} words (script {n}), voice ends {words[-1]['e']:.2f}s")
    return src

# ---------------------------------------------------------------- page
def prep_media(reel):
    """Every video named in MEDIA({...}) of shots.js is split into JPG frames once: build/clips/<name>/00001.jpg + n.txt."""
    src = open(os.path.join(reel, "shots.js"), encoding="utf-8").read()
    m = re.search(r"MEDIA\(\s*\{(.*?)\}\s*\)", src, re.S)
    if not m: return
    for name, path in re.findall(r"([A-Za-z_]\w*)\s*:\s*['\"]([^'\"]+\.(?:mp4|mov|m4v|webm))['\"]", m.group(1), re.I):
        full = path if path.startswith("/") else os.path.join(reel, path)
        d = os.path.join(reel, "build", "clips", name); nt = os.path.join(d, "n.txt")
        if not os.path.exists(full): print(f"WARN clip missing: {path}"); continue
        if os.path.exists(nt) and os.path.getmtime(nt) > os.path.getmtime(full): continue
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        # portrait 1080x1920 cover crop, 30 fps, no audio (the narrator carries the sound)
        sh("ffmpeg", "-y", "-v", "error", "-i", full, "-vf", f"fps={FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920", "-q:v", "3", os.path.join(d, "%05d.jpg"))
        n = len(glob.glob(os.path.join(d, "*.jpg"))); open(nt, "w").write(str(n))
        print(f"OK clip {name}: {n} frames ({n / FPS:.1f}s)")

def open_page(p, reel):
    b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files", "--font-render-hinting=none", "--disable-web-security", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto("file://" + ENGINE + "?reel=" + reel)
    st = pg.evaluate("() => window.READY")
    if errs or st.get("error"):
        b.close(); sys.exit(f"PAGE ERROR: {st.get('error') or ''} {errs[:3]}")
    if st.get("missing"):
        b.close(); sys.exit(f"FONT FALLBACK: {st['missing']}")
    if st.get("mediaMissing"):
        print(f"WARN media missing (drawn as a placeholder): {st['mediaMissing']}")
    return b, pg

def story_meta(reel):
    os.makedirs(os.path.join(reel, "build"), exist_ok=True); prep_media(reel)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b, pg = open_page(p, reel); meta = pg.evaluate("() => window.STORY"); b.close()
    json.dump(meta, open(os.path.join(reel, "build", "story.json"), "w"), ensure_ascii=False, indent=1)
    return meta

def grab(pg, f, q=.95):
    d = pg.evaluate("async ([f, q]) => { await renderAsync(f); return grab(q); }", [f, q])
    return base64.b64decode(d.split(",", 1)[1])

# ---------------------------------------------------------------- stills
def tile(images, out, cols=4, w=270):
    from PIL import Image
    ims = [Image.open(i).convert("RGB").resize((w, int(w * 1920 / 1080))) for i in images]
    rows = (len(ims) + cols - 1) // cols; h = ims[0].height
    sheet = Image.new("RGB", (cols * w, rows * h), (255, 244, 234))
    for k, im in enumerate(ims):
        c, r = k % cols, k // cols
        sheet.paste(im, ((cols - 1 - c) * w, r * h))   # right-to-left, like the language
    sheet.save(out, quality=88); return out

def cmd_stills(reel, times="auto"):
    from playwright.sync_api import sync_playwright
    cmd_words(reel, quiet=True)
    d = os.path.join(reel, "build", "stills"); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    with sync_playwright() as p:
        b, pg = open_page(p, reel); meta = pg.evaluate("() => window.STORY")
        if times == "auto":   # frame 0, the busiest moment of every shot (just before it ends), the end card, the loop point
            ts = [0.0] + [max(s["s"] + .3, s["e"] - .35) for s in meta["spans"]] + [meta["endStart"] + 2.2, meta["dur"] - 1 / FPS]
        else:
            ts = [float(x) for x in times.split(",")]
        files = []
        for t in ts:
            f = min(meta["frames"] - 1, int(round(t * FPS))); fn = os.path.join(d, f"s_{t:06.2f}.jpg")
            open(fn, "wb").write(grab(pg, f, .92)); files.append(fn)
        b.close()
    sheet = tile(files, os.path.join(reel, "build", "stills_sheet.jpg"))
    print("OK stills:", len(files), "->", d); print("OK sheet:", sheet)

# ---------------------------------------------------------------- render (parallel, one file per shot)
def _render_segments(args):
    reel, jobs = args
    from playwright.sync_api import sync_playwright
    done = []
    with sync_playwright() as p:
        b, pg = open_page(p, reel)
        for (name, f0, f1) in jobs:
            fin = os.path.join(reel, "build", "seg", name + ".mp4"); tmp = fin[:-4] + ".part.mp4"
            ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                                   "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
            for f in range(f0, f1): ff.stdin.write(grab(pg, f))
            ff.stdin.close(); code = ff.wait()
            if code == 0: os.replace(tmp, fin); done.append(name)
        b.close()
    return done

def cmd_render(reel, workers=3, only=None):
    cmd_words(reel, quiet=True)
    meta = story_meta(reel)
    seg = os.path.join(reel, "build", "seg"); os.makedirs(seg, exist_ok=True)
    spans = [(f"shot_{i:02d}", int(round(s["s"] * FPS)), int(round(s["e"] * FPS))) for i, s in enumerate(meta["spans"])]
    spans.append(("shot_zz_end", int(round(meta["endStart"] * FPS)), meta["frames"]))
    keep = {(f"shot_{int(i):02d}" if i.isdigit() else f"shot_{i}") for i in only.split(",")} if only else None   # --only 3,zz_end re-renders the end card too
    todo = [s for s in spans if (keep is None or s[0] in keep) and s[2] > s[1]]
    if keep is None:
        for f in glob.glob(os.path.join(seg, "*.mp4")): os.remove(f)
    groups = [todo[k::workers] for k in range(workers)]
    t0 = time.time()
    with ProcessPoolExecutor(workers) as ex:
        res = sum(ex.map(_render_segments, [(reel, g) for g in groups if g]), [])
    missing = [s[0] for s in spans if not os.path.exists(os.path.join(seg, s[0] + ".mp4"))]
    if missing: sys.exit(f"render failed for {missing}")
    lst = os.path.join(seg, "list.txt")
    open(lst, "w").write("".join(f"file '{os.path.join(seg, s[0] + '.mp4')}'\n" for s in spans if s[2] > s[1]))
    out = os.path.join(reel, "build", "silent.mp4")
    sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out + ".part.mp4"); os.replace(out + ".part.mp4", out)
    print(f"OK render: {len(res)} segments in {time.time() - t0:.0f}s -> {out} ({meta['dur']:.2f}s, {meta['frames']} frames)")

# ---------------------------------------------------------------- audio
def cmd_audio(reel, mood="chill", seed=7):
    sys.path.insert(0, os.path.join(ROOT, "story", "tools")); sys.path.insert(0, os.path.join(ROOT, "tools"))
    import audio_mix
    meta = json.load(open(os.path.join(reel, "build", "story.json")))
    audio_mix.mix(reel, meta, OFFSET, mood, seed)

# ---------------------------------------------------------------- master
def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    summ = r[r.rfind("Summary:"):]
    I = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1))
    tp = re.search(r"True peak:\s+Peak:\s+(-?[\d.inf]+) dBFS", summ, re.S)
    return I, float(tp.group(1)) if tp else 0.0

def master_audio(wav, out_m4a, target=-14.0, tp_max=-1.3):
    g, ceil = -6.0, -1.8
    for it in range(8):
        lim = 10 ** (ceil / 20)
        af = f"aresample=192000,volume={g:.2f}dB,alimiter=limit={lim:.4f}:attack=1:release=60:level=disabled,aresample=48000"
        sh("ffmpeg", "-y", "-v", "error", "-i", wav, "-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out_m4a)
        I, tp = loudness(out_m4a)
        ok = abs(I - target) <= 0.8 and tp < tp_max
        print(f"  master pass {it + 1}: gain {g:+.1f} dB, ceiling {ceil:.1f} -> {I:.1f} LUFS, TP {tp:.1f} dBTP{'  OK' if ok else ''}")
        if ok: return I, tp
        if tp >= tp_max: ceil -= 0.4
        g += (target - I) * (0.9 if abs(target - I) > 1 else 0.6)
    return I, tp

def cmd_master(reel):
    b = os.path.join(reel, "build"); silent = os.path.join(b, "silent.mp4")
    res = {}
    for name, wav in (("final", "mix.wav"), ("final-no-music", "mix_nomusic.wav")):
        m4a = os.path.join(b, name + ".m4a"); res[name] = master_audio(os.path.join(b, wav), m4a)
        out = os.path.join(b, name + ".mp4")
        sh("ffmpeg", "-y", "-v", "error", "-i", silent, "-i", m4a, "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", out + ".part.mp4")
        os.replace(out + ".part.mp4", out)
    # upload copy: always re-made from the current final
    up = os.path.join(reel, "reel.mp4")
    sh("ffmpeg", "-y", "-v", "error", "-i", os.path.join(b, "final.mp4"), "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
       "-c:a", "copy", "-movflags", "+faststart", up + ".part.mp4"); os.replace(up + ".part.mp4", up)
    meta = json.load(open(os.path.join(b, "story.json")))
    sh("ffmpeg", "-y", "-v", "error", "-ss", "0", "-i", up, "-frames:v", "1", "-q:v", "2", os.path.join(reel, "reel_cover.jpg"))
    sheet_from_video(reel, up, meta)
    mb = os.path.getsize(up) / 1e6
    print(f"OK master: final {res['final'][0]:.1f} LUFS / {res['final'][1]:.1f} dBTP, upload copy {mb:.1f} MB -> {up}")

def sheet_from_video(reel, video, meta):
    d = os.path.join(reel, "build", "sheet"); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    vd = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout or 0)
    ts = [0.0] + [(s["s"] + s["e"]) / 2 for s in meta["spans"]] + [meta["endStart"] + 2.4, meta["dur"] - .05]
    files = []
    for k, t in enumerate(ts):
        fn = os.path.join(d, f"{k:02d}.jpg"); t = min(t, vd - .1) if vd else t
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", "-q:v", "3", fn])
        if os.path.exists(fn): files.append(fn)
    tile(files, os.path.join(reel, "reel_sheet.jpg"))

# ---------------------------------------------------------------- voice + caption check (GitHub Action)
def git(*a, check=True):
    return subprocess.run(["git", "-C", ROOT, *a], check=check, capture_output=True, text=True)

def action_request(reel, req, wait_for, timeout=1500):
    rel = os.path.relpath(reel, ROOT)
    req.update({"reel": rel, "stamp": time.strftime("%Y%m%d-%H%M%S")})
    os.makedirs(os.path.join(ROOT, "voice"), exist_ok=True)
    json.dump(req, open(os.path.join(ROOT, "voice", "request.json"), "w"), ensure_ascii=False, indent=1)
    paths = ["voice/request.json", os.path.join(rel, "script.json")] + [p for p in req.get("files", [])]
    git("add", "-f", *paths); git("commit", "-qm", f"voice {req['mode']}: {os.path.basename(reel)}")
    for k in range(3):
        if git("push", "-q", check=False).returncode == 0: break
        git("pull", "-q", "--rebase", check=False)
    st_path = os.path.join(reel, wait_for); t0 = time.time()
    print(f"  waiting for the voice Action ({req['mode']}) ...", flush=True)
    while time.time() - t0 < timeout:
        time.sleep(15); git("pull", "-q", "--rebase", check=False)
        if os.path.exists(st_path):
            st = json.load(open(st_path, encoding="utf-8"))
            if st.get("stamp") == req["stamp"]: return st
    sys.exit("TIMEOUT: the voice Action did not answer (check the Actions tab on GitHub)")

VOICE = "Umbriel"  # 30.12.2026 Liron: Achird sounds childish (measured 164 Hz median); he wants a voice for adult pet owners. Umbriel 116-124 Hz. He was sent 4 samples (Sadaltager, Umbriel, Iapetus, Alnilam): his pick replaces this.
# (history: Puck childish, Charon flat, Sulafat female, Algieba creepy with the suspense style)
# short English style (<= 200 chars, so every fallback path in voice_action.py keeps it); sent in speech_metadata.style, not in the spoken text
STYLE = ("Easygoing man in his forties chatting with a regular customer across the counter. Clear, full voice, low and warm, unhurried but moving, dry humour, sincere. Everyday Israeli conversation.")

def cmd_voice(reel, voice=VOICE, reuse=False, style=None):
    st = action_request(reel, {"mode": "align" if reuse else "tts", "voice": voice,
                               "style": style or STYLE},
                        "audio/voice_status.json")
    if not st.get("ok"): sys.exit("VOICE FAILED: " + st.get("error", "?"))
    print(f"OK voice: {st.get('model')} / {st.get('voice')}, {st.get('dur', 0):.1f}s, matched {st.get('matched')}/{st.get('total')} words")
    print("  heard:", st.get("heard", ""))
    cmd_words(reel)

def cmd_check(reel):
    b = os.path.join(reel, "build"); up = os.path.join(reel, "reel.mp4"); meta = json.load(open(os.path.join(b, "story.json")))
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size", "-of", "json", up], capture_output=True, text=True).stdout)
    v = next(s for s in pr["streams"] if s.get("width")); a = next(s for s in pr["streams"] if not s.get("width"))
    print(f"specs: {v['width']}x{v['height']} {v['r_frame_rate']} {v['pix_fmt']} {v['codec_name']} + {a['codec_name']}, {float(pr['format']['duration']):.2f}s, {int(pr['format']['size']) / 1e6:.1f} MB")
    for f in ("final.mp4", "final-no-music.mp4"):
        I, tp = loudness(os.path.join(b, f)); print(f"loudness {f}: {I:.1f} LUFS, TP {tp:.1f} dBTP {'OK' if abs(I + 14) <= .8 and tp < -1.3 else 'FIX'}")
    if not os.path.exists(os.path.join(reel, "audio", "words.json")):
        print("captions: draft timing (no narrator yet), sync check skipped"); return
    sh("ffmpeg", "-y", "-v", "error", "-i", os.path.join(b, "final-no-music.mp4"), "-ac", "1", "-ar", "16000", os.path.join(reel, "audio", "check.wav"))
    st = action_request(reel, {"mode": "check", "files": [os.path.join(os.path.relpath(reel, ROOT), "audio", "check.wav")]}, "audio/check_status.json")
    if not st.get("ok"): sys.exit("CHECK FAILED: " + st.get("error", "?"))
    heard = st["words"]; norm = lambda s: re.sub(r"[^\w]", "", NIKUD.sub("", s))
    words = json.loads(open(os.path.join(b, "words.js"), encoding="utf-8").read().split("=", 1)[1].split(";\n")[0])
    hit = 0
    for w in words:
        n = norm(w["w"]); hit += any(norm(h["w"]) == n and abs(h["s"] - w["s"]) <= .35 for h in heard)
    pct = 100 * hit / max(1, len(words))
    print(f"caption sync: {hit}/{len(words)} = {pct:.0f}% heard within ±0.35 s {'OK' if pct >= 95 else 'FIX (fix caption words to what was said)'}")
    print("  heard on the final:", " ".join(h["w"] for h in heard))

# ---------------------------------------------------------------- new
def cmd_new(slug):
    dst = os.path.join(ROOT, "posts", slug)
    if os.path.exists(dst): sys.exit(f"{dst} exists")
    shutil.copytree(TEMPLATE, dst, ignore=shutil.ignore_patterns("build", "audio", "reel*.mp4", "reel_*.jpg"))
    os.makedirs(os.path.join(dst, "audio")); print("OK new reel:", dst)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd"); ap.add_argument("reel")
    ap.add_argument("arg", nargs="?", default="auto")
    ap.add_argument("--workers", type=int, default=3); ap.add_argument("--only")
    ap.add_argument("--mood", default="chill"); ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--voice", default=VOICE); ap.add_argument("--reuse", action="store_true"); ap.add_argument("--style")
    a = ap.parse_args()
    if a.cmd == "new": cmd_new(a.reel); sys.exit()
    r = reel_dir(a.reel)
    if a.cmd == "words": cmd_words(r)
    elif a.cmd == "stills": cmd_stills(r, a.arg)
    elif a.cmd == "render": cmd_render(r, a.workers, a.only)
    elif a.cmd == "audio": cmd_audio(r, a.mood, a.seed)
    elif a.cmd == "master": cmd_master(r)
    elif a.cmd == "build": cmd_render(r, a.workers, a.only); cmd_audio(r, a.mood, a.seed); cmd_master(r)
    elif a.cmd == "voice": cmd_voice(r, a.voice, a.reuse, a.style)
    elif a.cmd == "check": cmd_check(r)
    else: sys.exit(__doc__)

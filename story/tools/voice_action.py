#!/usr/bin/env python3
"""Runs inside the GitHub Action (it can reach Google; the cloud workspace can't).

voice/request.json: {"reel": "posts/<slug>", "mode": "tts" | "align" | "check", "voice": "Charon", "style": "...", "stamp": "..."}
  tts   : one Gemini TTS take of the whole script -> <reel>/audio/vo.wav, then align
  align : re-align the existing vo.wav to script.json (no new TTS call; free tiers allow few calls a day)
  check : transcribe <reel>/audio/check.wav (the finished reel's voice track) -> audio/check_status.json
Word timings come from Whisper (a Hebrew-tuned model) aligned back to the script words.
The API key comes from the GEMINI_API_KEY secret and is never printed.
"""
import base64, difflib, json, os, re, subprocess, sys, time, wave, io
import requests

REQ = json.load(open("voice/request.json", encoding="utf-8"))
REEL = REQ["reel"]
if not re.fullmatch(r"(posts|story)/[A-Za-z0-9._/-]+", REEL) or ".." in REEL: sys.exit("bad reel path")
AUD = os.path.join(REEL, "audio"); os.makedirs(AUD, exist_ok=True)
NIKUD = re.compile(r"[֑-ׇ]")
MODELS = [m for m in [os.environ.get("GEMINI_TTS_MODEL")] if m] + ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-pro-preview-tts", "gemini-2.5-flash-preview-tts"]
WHISPER = os.environ.get("WHISPER_MODEL") or "ivrit-ai/whisper-large-v3-turbo-ct2"

def status(name, **kw):
    kw["stamp"] = REQ.get("stamp"); json.dump(kw, open(os.path.join(AUD, name), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in kw.items() if k not in ("words",)}, ensure_ascii=False)[:2000])

def script_words():
    lines = json.load(open(os.path.join(REEL, "script.json"), encoding="utf-8"))
    out = []
    for li, L in enumerate(lines):
        for w in L.split(): out.append({"w": w.replace("*", ""), "key": "*" in w, "line": li})
    return lines, out

def norm(w): return re.sub(r"[^\w]", "", NIKUD.sub("", w)).replace("_", "")

# ------------------------------------------------------------------ TTS
def pcm_to_wav(pcm, rate):
    b = io.BytesIO(); w = wave.open(b, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm); w.close(); return b.getvalue()

def tts(text, voice, style):
    key = os.environ.get("GEMINI_API_KEY")
    if not key: raise RuntimeError("GEMINI_API_KEY secret is missing in the repo (Settings > Secrets and variables > Actions)")
    last = ""
    for model in MODELS:
        legacy = model.startswith("gemini-2.5")
        body = {"contents": [{"parts": [{"text": (f"{style}\n\n{text}" if legacy and style else text)}]}],
                "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
        # 20.12.2026 (decision 18.12): on gemini-3.x the style goes in speech_metadata.style, never in the spoken text.
        # Fallbacks if the API rejects that field: systemInstruction, then a short inline directive.
        if not legacy and style: body["contents"][0]["parts"][0]["speech_metadata"] = {"style": style}
        for attempt in range(5):
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", headers={"x-goog-api-key": key, "Content-Type": "application/json"}, json=body, timeout=300)
            if r.status_code == 429: time.sleep(20 * (attempt + 1)); continue
            if r.status_code == 400 and "speech_metadata" in body["contents"][0]["parts"][0]:
                body["contents"][0]["parts"][0].pop("speech_metadata"); body["systemInstruction"] = {"parts": [{"text": style}]}
                print(f"  {model}: speech_metadata rejected ({r.text[:120]}), trying systemInstruction"); continue
            if r.status_code == 400 and "systemInstruction" in body and ("system" in r.text.lower() or "instruction" in r.text.lower()):
                # newer TTS models reject a developer/system instruction: put the style inline, as Google's TTS docs do
                body.pop("systemInstruction")
                # keep it to one short directive: gemini-3.8 read a long inline style aloud (6.12.2026)
                say = style if style and len(style) <= 200 else "Calm, warm shop owner in his forties, natural full voice, relaxed pace:"
                body["contents"][0]["parts"][0]["text"] = f"{say} {text}"
                print(f"  {model}: style moved inline (no system instruction support)"); continue
            break
        if r.status_code != 200:
            last = f"{model}: HTTP {r.status_code} {r.text[:300]}"; print("  skip", last); continue
        parts = r.json()["candidates"][0]["content"]["parts"]
        p = next(p for p in parts if "inlineData" in p)["inlineData"]
        data = base64.b64decode(p["data"]); mime = p.get("mimeType", "")
        if data[:4] != b"RIFF":
            rate = int(re.search(r"rate=(\d+)", mime).group(1)) if "rate=" in mime else 24000
            data = pcm_to_wav(data, rate)
        return data, model
    raise RuntimeError("every TTS model failed. Last: " + last)

# ------------------------------------------------------------------ Whisper + alignment
_model = None
def transcribe(path):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        try: _model = WhisperModel(WHISPER, device="cpu", compute_type="int8")
        except Exception as e:
            print("  Hebrew model failed, falling back to large-v3-turbo:", e); _model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
    segs, info = _model.transcribe(path, language="he", word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    words = []
    for s in segs:
        for w in (s.words or []):
            if w.word.strip(): words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
    return words

def align(script, heard, dur):
    S = [norm(w["w"]) for w in script]; A = [norm(h["w"]) for h in heard]
    start = [None] * len(S); sm = difflib.SequenceMatcher(a=S, b=A, autojunk=False); matched = 0
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): start[blk.a + k] = heard[blk.b + k]["s"]; matched += 1
    # fuzzy pass inside the gaps (prefixes, spelling, numbers read as words)
    used = {i for blk in sm.get_matching_blocks() for i in range(blk.b, blk.b + blk.size)}
    j0 = 0
    for i in range(len(S)):
        if start[i] is not None:
            j0 = next((j for j, h in enumerate(heard) if h["s"] == start[i]), j0) + 1; continue
        best, bj = 0, None
        for j in range(j0, min(len(A), j0 + 4)):
            if j in used: continue
            r = difflib.SequenceMatcher(a=S[i], b=A[j]).ratio()
            if r > best: best, bj = r, j
        if bj is not None and best >= .6: start[i] = heard[bj]["s"]; used.add(bj); j0 = bj + 1; matched += 1
    for i in range(len(S)):                       # interpolate what was not heard
        if start[i] is None:
            lo = next((j for j in range(i - 1, -1, -1) if start[j] is not None), None); hi = next((j for j in range(i + 1, len(S)) if start[j] is not None), None)
            if lo is not None and hi is not None: start[i] = start[lo] + (start[hi] - start[lo]) * (i - lo) / (hi - lo)
            elif lo is not None: start[i] = start[lo] + .3
            elif hi is not None: start[i] = max(0.0, start[hi] - .35 * (hi - i))   # unheard first word: just before the next heard one
            else: start[i] = 0.0
    for i in range(1, len(start)): start[i] = max(start[i], start[i - 1] + .02)
    out = []
    for i, w in enumerate(script):
        e = start[i + 1] if i + 1 < len(start) else dur
        out.append({"w": w["w"], "s": round(start[i], 3), "e": round(min(e, start[i] + 1.2), 3), "line": w["line"], "key": w["key"]})
    return out, matched

def wav_dur(p):
    with wave.open(p) as w: return w.getnframes() / w.getframerate()

def main():
    mode = REQ["mode"]
    try:
        if mode == "check":
            heard = transcribe(os.path.join(AUD, "check.wav"))
            status("check_status.json", ok=True, words=heard); return
        lines, script = script_words()
        model = REQ.get("model_used")
        if mode == "tts":
            text = "\n".join(l.replace("*", "") for l in lines)
            data, model = tts(text, REQ.get("voice", "Charon"), REQ.get("style", ""))
            open(os.path.join(AUD, "vo_raw.wav"), "wb").write(data)
            # trim silence at both ends so the hook lands on frame 1; mono 44.1 kHz
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(AUD, "vo_raw.wav"), "-af",
                            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                            "-ac", "1", "-ar", "44100", os.path.join(AUD, "vo.wav")], check=True)
            os.remove(os.path.join(AUD, "vo_raw.wav"))
        vo = os.path.join(AUD, "vo.wav")
        if not os.path.exists(vo): raise RuntimeError("no audio/vo.wav to align")
        heard = transcribe(vo); dur = wav_dur(vo)
        # 2026-12-08: when the model reads the English style directive aloud, Whisper may transcribe it in Latin letters.
        # Drop those words so they never match a script word, and the preamble cut below lands on the first Hebrew word.
        heard = [h for h in heard if not re.search("[A-Za-z]", h["w"])]
        words, matched = align(script, heard, dur)
        # the newer TTS models sometimes read the (English) style directive aloud before the script.
        # Whisper runs in Hebrew and skips it, so the first script word starts late: cut everything before it.
        lead = (words[0]["s"] - .2) if words else 0
        if lead > .6:
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{lead:.3f}", "-i", vo, "-ac", "1", "-ar", "44100", vo + ".tmp.wav"], check=True)
            os.replace(vo + ".tmp.wav", vo)
            for w in words:
                for k in ("s", "e"):
                    if k in w: w[k] = round(w[k] - lead, 3)
            heard = [dict(h, s=h["s"] - lead, e=h.get("e", h["s"]) - lead) for h in heard if h["s"] >= lead - .05]
            dur = wav_dur(vo); print(f"  trimmed {lead:.2f}s of spoken preamble (style directive read aloud)")
        json.dump(words, open(os.path.join(AUD, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        heard_txt = " ".join(h["w"] for h in heard)
        open(os.path.join(AUD, "heard.txt"), "w", encoding="utf-8").write(heard_txt + "\n")
        status("voice_status.json", ok=True, mode=mode, model=model, voice=REQ.get("voice"), dur=dur, matched=matched, total=len(script), heard=heard_txt)
    except Exception as e:
        status("check_status.json" if mode == "check" else "voice_status.json", ok=False, mode=mode, error=str(e)[:600])

main()

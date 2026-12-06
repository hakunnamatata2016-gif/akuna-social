#!/usr/bin/env python3
"""בדיקת כיתוב לאינסטגרם לפני תזמון (שכבת אינסטגרם, סעיף ב' ו-ח' ב-SKILL.md).

שימוש:
    python3 tools/ig_check.py caption.txt                 # בדיקה בלבד
    python3 tools/ig_check.py caption.txt --fix           # מנקה תווים נסתרים ומקפים ארוכים ושומר
    python3 tools/ig_check.py caption.txt --keywords "מזון לכלבים,חנות חיות בנתניה"

מדפיס את 125 התווים שאינסטגרם מציג לפני "עוד", ובודק: האשטגים (עד 5),
תווים נסתרים, מקף ארוך, אימוג'ים, ביטויים אסורים ומילות חיפוש.
יוצא עם קוד 1 אם יש FAIL.
"""
import argparse
import re
import sys
import unicodedata

VISIBLE = 125
MAX_TAGS = 5
MAX_EMOJI = 3

# תווים נסתרים שנשארים בהעתק-הדבק. לא נוגעים ב-RLM/LRM (‎U+200E/F), כי הם עוזרים ל-RTL.
INVISIBLE = {
    "​": "zero-width space", "‌": "ZWNJ", "‍": "ZWJ",
    "⁠": "word joiner", "﻿": "BOM", "­": "soft hyphen",
    "᠎": "mongolian vowel sep", "⁣": "invisible separator",
    "⁢": "invisible times", "⁤": "invisible plus",
}

BANNED = [
    "הכירו את", "גלו", "חוויה", "פינוק אמיתי", "מושלם ל", "החבר הכי טוב שלכם",
    "מגיע להם רק את הטוב ביותר", "בואו נדבר על", "לא תאמינו", "מהפכה", "ללא פשרות",
    "איכות ללא תחרות", "עצרו את הגלילה", "אל תגללו", "עקבו לעוד", "עקבו אחרינו לעוד",
    "בסרטון הזה", "היום אני אראה לכם", "היי לכולם", "שלום חברים", "רוצו לקנות",
    "האלגוריתם", "#fyp", "#viral", "#explorepage", "#foryou",
]

EMOJI_RE = re.compile("[\U0001F300-\U0001FAFF☀-➿\U0001F1E6-\U0001F1FF]")
TAG_RE = re.compile(r"#[\w֐-׿]+")


def clean(text):
    found = {}
    for ch, name in INVISIBLE.items():
        n = text.count(ch)
        if n:
            found[name] = n
            text = text.replace(ch, "")
    for ch in text:
        if unicodedata.category(ch) == "Cf" and "\U000e0000" <= ch <= "\U000e007f":
            found["tag chars"] = found.get("tag chars", 0) + 1
    text = re.sub("[\U000e0000-\U000e007f]", "", text)
    dashes = text.count("—")
    text = text.replace(" — ", ", ").replace("—", ", ")
    text = text.replace("…", "...")
    return text, found, dashes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--fix", action="store_true")
    ap.add_argument("--keywords", default="")
    a = ap.parse_args()

    raw = open(a.file, encoding="utf-8").read()
    text, invisible, dashes = clean(raw)
    fails = warns = 0

    def rep(level, label, msg):
        nonlocal fails, warns
        fails += level == "FAIL"
        warns += level == "WARN"
        print(f"  {level:4}  {label:14} {msg}")

    shown = text.strip().replace("\n", " ⏎ ")[:VISIBLE]
    print("\n  מה שרואים בפיד לפני \"עוד\":")
    print("  +" + "-" * 62 + "+")
    for i in range(0, len(shown), 60):
        print("  | " + shown[i:i + 60].ljust(60) + " |")
    print("  +" + "-" * 50 + " ... עוד +\n")

    first = text.strip().split("\n")[0]
    if len(first) > VISIBLE:
        rep("WARN", "שורה ראשונה", f"{len(first)} תווים, נחתכת ב-{VISIBLE}. לסיים על צוק, לא באמצע מילה")
    else:
        rep("PASS", "שורה ראשונה", f"{len(first)}/{VISIBLE} תווים")
    if first.lstrip().startswith("#") or (first and EMOJI_RE.match(first.lstrip()[:1] or " ")):
        rep("FAIL", "פתיחה", "שורה ראשונה נפתחת בהאשטג או באימוג'י")

    tags = TAG_RE.findall(text)
    rep("FAIL" if len(tags) > MAX_TAGS else "PASS", "האשטגים",
        f"{len(tags)}/{MAX_TAGS}" + (" (אינסטגרם חוסמת יותר מ-5)" if len(tags) > MAX_TAGS else "") +
        (f": {' '.join(tags)}" if tags else ""))

    emo = len(EMOJI_RE.findall(text))
    rep("WARN" if emo > MAX_EMOJI + 4 else "PASS", "אימוג'ים",
        f"{emo} (שורות הקישור 🛒💬📍📞 לא נחשבות לעומס)")

    rep("FAIL" if invisible else "PASS", "תווים נסתרים",
        ", ".join(f"{k}×{v}" for k, v in invisible.items()) if invisible else "אין")
    rep("FAIL" if dashes else "PASS", "מקף ארוך", f"{dashes}" if dashes else "אין")

    heb = "\u0590-\u05FF"
    hits = [b for b in BANNED
            if re.search(f"(?<![{heb}])" + re.escape(b) + (f"(?![{heb}])" if b == "גלו" else ""), text)]
    rep("FAIL" if hits else "PASS", "ביטויים אסורים", ", ".join(hits) if hits else "אין")

    if a.keywords:
        kws = [k.strip() for k in a.keywords.split(",") if k.strip()]
        missing = [k for k in kws if k not in text]
        in_first = [k for k in kws if k in first]
        rep("WARN" if missing else "PASS", "מילות חיפוש",
            f"{len(kws) - len(missing)}/{len(kws)}" + (f", חסר: {', '.join(missing)}" if missing else ""))
        rep("PASS" if in_first else "WARN", "חיפוש בשורה 1",
            ", ".join(in_first) if in_first else "אף מילת חיפוש לא בשורה הראשונה")

    if a.fix and (invisible or dashes):
        open(a.file, "w", encoding="utf-8").write(text)
        print("\n  נוקה ונשמר. מקפים ארוכים הוחלפו בפסיק, לבדוק שהמשפט עדיין נשמע טוב.")

    print(f"\n  {'READY' if not fails else 'NOT READY'}  ·  {fails} FAIL  ·  {warns} WARN\n")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()

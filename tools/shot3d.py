#!/usr/bin/env python3
"""Render a 3D (three.js) page to an image: tools/shot3d.py page.html out.png [--h 1350] [--q "h=1920"]
The page sets window.__ready=false at start and true after renderer.render()."""
import argparse, os, shutil
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("html"); ap.add_argument("out"); ap.add_argument("--h", type=int, default=1350); ap.add_argument("--q", default="")
a = ap.parse_args()
CHROME = shutil.which("google-chrome") or shutil.which("chromium")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--font-render-hinting=none"])
    pg = b.new_page(viewport={"width": 1080, "height": a.h})
    pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
    pg.goto("file://" + os.path.abspath(a.html) + ("?" + a.q if a.q else ""))
    pg.wait_for_function("() => window.__ready === true", timeout=240000)
    pg.screenshot(path=a.out, type="png"); b.close()
print("OK", a.out)

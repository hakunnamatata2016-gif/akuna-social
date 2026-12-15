# Blender pipeline (bpy, free & local)
- `akuna_shot.py`: staged, idempotent shot script (reset → set → hero assets → materials → lights/world → camera rig → render settings). Stages: `--stage test | preview | final`.
- In the cloud: `python3.11 -m venv bvenv && bvenv/bin/pip install bpy==4.5.0`, then run via `runpy` (see the script header). Cycles CPU on 2 cores: ~37 s per frame at 540x960, 24 samples, so a full 26 s reel at 1080x1920 takes hours. Use it for hero shots (1–3 s, or stills composited into the R3 reel), or run `--stage final` on a machine with a GPU (OptiX/CUDA/HIP/Metal are picked up automatically).
- Tweak: `P` at the top (focal, fstop, dolly_from/to, light powers, samples).

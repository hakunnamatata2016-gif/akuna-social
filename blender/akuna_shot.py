"""
Akuna Matata · Blender (bpy) shot pipeline — free & local only (Blender 4.x, Cycles CPU/GPU, OIDN).
Shot: "the reveal" — the Premio Pillows tub on a kraft-paper table, treat pillows around it (one cracked open,
soft filling showing), a slow 50 mm dolly-arc with anticipation and settle, DOF locked on the lid.

Run (idempotent; re-running rebuilds the scene, never duplicates):
  blender -b -P blender/akuna_shot.py -- --stage test   --lid media-in/b074c52248b1.jpg --out out/
  blender -b -P blender/akuna_shot.py -- --stage preview ...      # low-res, low-sample motion preview (mp4)
  blender -b -P blender/akuna_shot.py -- --stage final   ...      # 1080x1920 Cycles + OIDN, PNG sequence
or inside Python with the `bpy` wheel:  python -c "import runpy,sys; sys.argv=['x','--','--stage','test']; runpy.run_path('blender/akuna_shot.py')"

Stages inside: reset → collections → set & assets → materials (Principled + noise/voronoi roughness & bump,
bevel, sheen) → lights (key/fill/rim + world) → camera rig (Bezier ease, drift, DOF) → render settings.
"""
import bpy, math, os, sys, argparse
from mathutils import Vector

# ---------------------------------------------------------------- params you will tweak
P = dict(
    fps=30, seconds=5.0, res=(1080, 1920),
    focal=50, fstop=2.2, dolly_from=(-0.55, -2.35, 0.95), dolly_to=(0.25, -1.65, 0.62), look=(0.0, 0.0, 0.12),
    key_power=140, key_size=1.6, fill_power=30, rim_power=110, world_strength=0.25,
    samples_test=24, samples_preview=12, samples_final=96, preview_scale=0.4,
    paper="#F4E5D2", kraft="#D7B487", red="#D3171F", pillow="#8A4A22", filling="#FFF4E4",
)

def hex2lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

# ---------------------------------------------------------------- 1 · reset (idempotent)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.fps = P['fps']; sc.frame_start = 1; sc.frame_end = int(P['fps'] * P['seconds'])
    for name in ("SET", "HERO", "LIGHTS", "CAM"):
        col = bpy.data.collections.new(name); sc.collection.children.link(col)
    return sc

def into(obj, col):
    for c in obj.users_collection: c.objects.unlink(obj)
    bpy.data.collections[col].objects.link(obj); return obj

# ---------------------------------------------------------------- 2 · materials (built-in nodes only)
def mat_principled(name, color, rough=0.5, bump=0.0, bump_scale=40.0, voronoi=False, sheen=0.0, coat=0.0, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; Lk = nt.links
    b = N["Principled BSDF"]; b.inputs["Base Color"].default_value = hex2lin(color); b.inputs["Roughness"].default_value = rough
    if "Sheen Weight" in b.inputs: b.inputs["Sheen Weight"].default_value = sheen
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    tc = N.new("ShaderNodeTexCoord")
    if img:   # the real catalog photo as the lid print
        t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.abspath(img)); t.extension = 'CLIP'
        Lk.new(tc.outputs["UV"], t.inputs["Vector"]); Lk.new(t.outputs["Color"], b.inputs["Base Color"])
    # roughness variation: noise → map range, so nothing reads as flat plastic
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = bump_scale; nz.inputs["Detail"].default_value = 8
    Lk.new(tc.outputs["Object"], nz.inputs["Vector"])
    mr = N.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = rough * 0.8; mr.inputs["To Max"].default_value = min(1, rough * 1.25)
    Lk.new(nz.outputs["Fac"], mr.inputs["Value"]); Lk.new(mr.outputs["Result"], b.inputs["Roughness"])
    if bump > 0:
        src = nz.outputs["Fac"]
        if voronoi:   # crumbly baked texture (treat pillows)
            vo = N.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = bump_scale * 1.5; Lk.new(tc.outputs["Object"], vo.inputs["Vector"]); src = vo.outputs["Distance"]
        bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.002
        bv = N.new("ShaderNodeBevel"); bv.inputs["Radius"].default_value = 0.004   # soft rounded edges in the shading
        Lk.new(bv.outputs["Normal"], bp.inputs["Normal"]); Lk.new(src, bp.inputs["Height"]); Lk.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

# ---------------------------------------------------------------- 3 · set & assets
def add(mesh_op, name, col, **kw):
    mesh_op(**kw); o = bpy.context.active_object; o.name = name; return into(o, col)

def smooth(o, levels=2, bevel=None):
    if bevel: m = o.modifiers.new("bevel", 'BEVEL'); m.width = bevel; m.segments = 3
    s = o.modifiers.new("subd", 'SUBSURF'); s.levels = levels; s.render_levels = levels
    for p in o.data.polygons: p.use_smooth = True
    return o

def build_set():
    M = dict(
        table=mat_principled("kraft", P['kraft'], 0.75, bump=0.25, bump_scale=60),
        wall=mat_principled("paper", P['paper'], 0.9, bump=0.05, bump_scale=8),
    )
    # cyclorama: a plane bent into a wall with a soft curve (no seam)
    cyc = add(bpy.ops.mesh.primitive_plane_add, "cyclorama", "SET", size=1)
    cyc.scale = (12, 9, 1); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=40); bpy.ops.object.mode_set(mode='OBJECT')
    for v in cyc.data.vertices:
        y = v.co.y - 1.2          # flat floor up to y = 1.2 behind the hero, then a soft curve up into the wall
        if y > 0: v.co.z = y * y * 0.9 if y < 1.2 else 1.296 + (y - 1.2) * 2.16
    cyc.location.z = -0.08; cyc.data.materials.append(M['wall']); smooth(cyc, 1)
    table = add(bpy.ops.mesh.primitive_cube_add, "table", "SET", size=1, location=(0, 0, -0.04))
    table.scale = (2.4, 1.6, 0.08); bpy.ops.object.transform_apply(scale=True); table.data.materials.append(M['table']); smooth(table, 2, bevel=0.02)
    return M

def build_hero(lid_img):
    red = mat_principled("tub_red", P['red'], 0.3, bump=0.02, coat=0.8)
    lid = mat_principled("lid", "#FFFFFF", 0.22, coat=1.0, img=lid_img)
    pil = mat_principled("pillow", P['pillow'], 0.85, bump=0.6, bump_scale=35, voronoi=True)
    fil = mat_principled("filling", P['filling'], 0.35, bump=0.1, bump_scale=20, sheen=0.3)
    # tub: tapered cylinder + rounded rim; the lid disc carries the catalog photo (UV = planar from top)
    tub = add(bpy.ops.mesh.primitive_cylinder_add, "tub", "HERO", vertices=96, radius=0.18, depth=0.1, location=(0, 0, 0.05))
    for v in tub.data.vertices:
        if v.co.z < 0: v.co.x *= 0.86; v.co.y *= 0.86
    tub.data.materials.append(red); smooth(tub, 1, bevel=0.006)
    lidd = add(bpy.ops.mesh.primitive_circle_add, "lid", "HERO", vertices=128, radius=0.185, fill_type='NGON', location=(0, 0, 0.1015))
    if not lidd.data.uv_layers: lidd.data.uv_layers.new(name="UVMap")
    uv = lidd.data.uv_layers.active.data
    for poly in lidd.data.polygons:
        for li in poly.loop_indices:
            co = lidd.data.vertices[lidd.data.loops[li].vertex_index].co
            # map the lid circle onto the round part of the catalog photo (centre .47/.55, radius .335 of the image)
            uv[li].uv = (0.47 + co.x / 0.185 * 0.335, 0.55 + co.y / 0.185 * 0.335)
    lidd.data.materials.append(lid)
    hero = bpy.data.objects.new("hero_root", None); bpy.data.collections["HERO"].objects.link(hero)
    tub.parent = hero; lidd.parent = hero; hero.rotation_euler = (math.radians(32), 0, math.radians(-10)); hero.location = (0, 0.05, 0.06)
    # treat pillows: subdivided, squashed cubes = puffy cushions; one opens to show the filling
    pil_objs = []
    spots = [(-0.32, -0.18, 20), (-0.12, -0.34, -35), (0.24, -0.3, 60), (0.36, -0.08, 10), (-0.38, 0.12, 80)]
    for i, (x, y, rz) in enumerate(spots):
        p = add(bpy.ops.mesh.primitive_cube_add, f"pillow_{i}", "HERO", size=1, location=(x * 1.3, y * 1.1 - 0.05, 0.03))
        p.scale = (0.12, 0.1, 0.05); p.rotation_euler = (0, 0, math.radians(rz)); bpy.ops.object.transform_apply(scale=True)
        p.data.materials.append(pil); smooth(p, 3); pil_objs.append(p)
    cr = add(bpy.ops.mesh.primitive_uv_sphere_add, "filling", "HERO", radius=0.035, location=(-0.156, -0.424, 0.062))
    cr.scale = (1.4, 0.8, 0.6); cr.data.materials.append(fil); smooth(cr, 1)
    return hero, pil_objs, cr

# ---------------------------------------------------------------- 4 · lights + world
def build_lights():
    def area(name, loc, power, size, color="#FFF1DC", look=(0, 0, 0.1)):
        d = bpy.data.lights.new(name, 'AREA'); d.energy = power; d.size = size; d.color = hex2lin(color)[:3]
        o = bpy.data.objects.new(name, d); bpy.data.collections["LIGHTS"].objects.link(o); o.location = loc
        t = o.constraints.new('TRACK_TO'); tgt = bpy.data.objects.get("aim") or bpy.data.objects.new("aim", None)
        if "aim" not in bpy.data.collections["LIGHTS"].objects: bpy.data.collections["LIGHTS"].objects.link(tgt)
        tgt.location = look; t.target = tgt; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'; return o
    area("key", (-1.6, -1.4, 2.0), P['key_power'], P['key_size'])                 # warm soft key, camera left
    area("fill", (1.8, -1.6, 0.8), P['fill_power'], 2.5, "#FFE9D6")              # low fill, camera right
    area("rim", (0.9, 1.6, 1.4), P['rim_power'], 0.8, "#FFD39C")                  # back rim to separate the tub
    w = bpy.data.worlds.new("world"); bpy.context.scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = hex2lin(P['paper']); bg.inputs["Strength"].default_value = P['world_strength']

# ---------------------------------------------------------------- 5 · camera rig: Bezier ease, anticipation, drift, DOF
def build_camera(focus_obj):
    cd = bpy.data.cameras.new("cam"); cd.lens = P['focal']; cd.sensor_width = 36
    cd.dof.use_dof = True; cd.dof.aperture_fstop = P['fstop']; cd.dof.focus_object = focus_obj
    cam = bpy.data.objects.new("cam", cd); bpy.data.collections["CAM"].objects.link(cam); bpy.context.scene.camera = cam
    aim = bpy.data.objects.new("cam_aim", None); bpy.data.collections["CAM"].objects.link(aim); aim.location = P['look']
    tc = cam.constraints.new('TRACK_TO'); tc.target = aim; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
    f0, f1 = bpy.context.scene.frame_start, bpy.context.scene.frame_end
    a, b = Vector(P['dolly_from']), Vector(P['dolly_to'])
    keys = [(f0, a), (f0 + 6, a + (a - b) * 0.04),            # anticipation: a small pull back first
            (int(f0 + (f1 - f0) * 0.72), b + (b - a) * 0.03),  # overshoot
            (f1, b)]                                           # settle
    for f, loc in keys: cam.location = loc; cam.keyframe_insert("location", frame=f)
    for fc in cam.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'BEZIER'; k.easing = 'AUTO'; k.handle_left_type = k.handle_right_type = 'AUTO_CLAMPED'
        nm = fc.modifiers.new('NOISE'); nm.scale = 40; nm.strength = 0.006; nm.phase = fc.array_index * 7   # hand-held drift
    return cam

# ---------------------------------------------------------------- 6 · render settings (crash-safe)
def render_settings(stage, out):
    sc = bpy.context.scene; r = sc.render
    try: bpy.ops.preferences.addon_enable(module="cycles")
    except Exception: pass
    r.engine = 'CYCLES'; cy = sc.cycles
    prefs = bpy.context.preferences.addons["cycles"].preferences
    dev = 'CPU'
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            prefs.compute_device_type = kind; prefs.get_devices()
            if any(d.type == kind for d in prefs.devices): dev = 'GPU'; [setattr(d, "use", True) for d in prefs.devices]; break
        except Exception: continue
    cy.device = dev
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03
    cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transparent_max_bounces = 4
    r.use_persistent_data = True                      # keeps BVH between frames → faster, fewer reloads
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    r.resolution_x, r.resolution_y = P['res']; os.makedirs(out, exist_ok=True)
    if stage == 'test':
        cy.samples = P['samples_test']; r.resolution_percentage = 50
        sc.frame_set(int(sc.frame_end * 0.75)); r.filepath = os.path.join(out, "test_frame.png"); r.image_settings.file_format = 'PNG'
    elif stage == 'preview':
        cy.samples = P['samples_preview']; r.resolution_percentage = int(P['preview_scale'] * 100)
        r.image_settings.file_format = 'FFMPEG'; r.ffmpeg.format = 'MPEG4'; r.ffmpeg.codec = 'H264'; r.ffmpeg.constant_rate_factor = 'MEDIUM'
        r.filepath = os.path.join(out, "preview_")
    else:
        cy.samples = P['samples_final']; r.resolution_percentage = 100
        r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'; r.filepath = os.path.join(out, "final_####")
        r.use_overwrite = False; r.use_placeholder = True     # crash-safe: resume a stopped render without redoing frames
    # subtle bloom on highlights (compositor glare)
    if os.environ.get('AKUNA_NO_GLARE'): return
    sc.use_nodes = True; nt = sc.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    rl = nt.nodes.new("CompositorNodeRLayers"); gl = nt.nodes.new("CompositorNodeGlare"); co = nt.nodes.new("CompositorNodeComposite")
    gl.glare_type = 'FOG_GLOW'; gl.threshold = 0.9; gl.size = 6
    try: gl.mix = -0.85
    except Exception: pass
    nt.links.new(rl.outputs["Image"], gl.inputs["Image"]); nt.links.new(gl.outputs["Image"], co.inputs["Image"])

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(); ap.add_argument("--stage", default="test", choices=["test", "preview", "final"])
    ap.add_argument("--lid", default="media-in/b074c52248b1.jpg"); ap.add_argument("--out", default="blender/out"); ap.add_argument("--build-only", action="store_true")
    a = ap.parse_args(argv)
    reset(); build_set(); hero, pillows, filling = build_hero(a.lid); build_lights(); build_camera(bpy.data.objects["lid"])
    render_settings(a.stage, a.out)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(a.out, "akuna_shot.blend")))
    if a.build_only: return
    if a.stage == 'test': bpy.ops.render.render(write_still=True)
    else: bpy.ops.render.render(animation=True)
    print("OK", a.stage, "->", a.out)

if __name__ == "__main__":
    main()

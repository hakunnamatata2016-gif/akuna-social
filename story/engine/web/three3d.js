// ============================================================
//  R3 — the 3D layer (three.js r149, WebGL, rendered frame by frame in headless Chromium).
//  A shot calls R3.frame(ctx, cam2d, setup) inside draw(): the 3D world is rendered and drawn
//  onto the 2D canvas, then the 2D layer (titles, notes, captions, brand, end card) goes on top.
//  Units: metres-ish. Floor y = 0, the cat is ~1.1 tall, the camera looks down -z.
//  15.12.2026 — Liron: "from today the reels are 3D, as professional as possible".
// ============================================================
const R3 = (() => {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;   // 30.12: PCFSoft ignored shadow.radius, the soft edge never worked
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, W / H, .05, 60);

  // ---------- materials ----------
  const C = (h) => new T.Color(h);
  function stripeTex(base, stripe, n = 7, w = 512, h = 256, o = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const R = rng(o.seed || 3);
    for (let i = 0; i < n; i++) {   // soft tabby stripes running around the body
      const x = (i + .5) / n * w + (R() - .5) * 20, ww = 14 + R() * 14;
      const gr = g.createLinearGradient(x - ww, 0, x + ww, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, stripe); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - ww, 0); g.bezierCurveTo(x + 20, h * .3, x - 20, h * .6, x - ww * .2, h * (o.len || .55)); g.lineTo(x + ww * .2, h * (o.len || .55)); g.bezierCurveTo(x + 10, h * .6, x + 30, h * .3, x + ww, 0); g.fill();
    }
    // fine fur noise
    const id = g.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const v = (R() - .5) * 14; id.data[i] += v; id.data[i + 1] += v; id.data[i + 2] += v; } g.putImageData(id, 0, 0);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function noiseTex(base, amp = 30, seed = 5, size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, size, size);
    const id = g.getImageData(0, 0, size, size), R = rng(seed);
    for (let i = 0; i < id.data.length; i += 4) { const v = (R() - .5) * amp; id.data[i] += v; id.data[i + 1] += v * .9; id.data[i + 2] += v * .8; }
    g.putImageData(id, 0, 0); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  const M = {
    fur: new T.MeshPhysicalMaterial({ map: stripeTex('#CF4B10', 'rgba(150,48,6,.6)', 9), roughness: .8, sheen: .35, sheenColor: C('#FFB979'), sheenRoughness: .6 }),
    furHead: new T.MeshPhysicalMaterial({ color: '#CF4B10', map: null, roughness: .8, sheen: .35, sheenColor: C('#FFB979'), sheenRoughness: .6 }),
    furPlain: new T.MeshPhysicalMaterial({ color: '#CF4B10', roughness: .8, sheen: .35, sheenColor: C('#FFB979'), sheenRoughness: .6 }),
    cream: new T.MeshPhysicalMaterial({ color: '#F6E2CB', roughness: .85, sheen: .3, sheenColor: C('#FFFFFF'), sheenRoughness: .6 }),
    pink: new T.MeshStandardMaterial({ color: '#E88A8F', roughness: .6 }),
    nose: new T.MeshPhysicalMaterial({ color: '#D9667A', roughness: .35, clearcoat: .6 }),
    iris: new T.MeshPhysicalMaterial({ color: '#F4B63C', roughness: .2, clearcoat: 1, clearcoatRoughness: .05, emissive: C('#5a3000'), emissiveIntensity: .25 }),
    pupil: new T.MeshPhysicalMaterial({ color: '#120C08', roughness: .15, clearcoat: 1 }),
    glint: new T.MeshBasicMaterial({ color: '#FFFFFF' }),
    mouth: new T.MeshStandardMaterial({ color: '#3A1A14', roughness: .7 }),
    bandana: new T.MeshPhysicalMaterial({ color: '#078B45', roughness: .7, sheen: .6, sheenColor: C('#7FE0A8') }),
    paper: new T.MeshStandardMaterial({ color: '#FFF4EA', roughness: .6 }),
    floor: new T.MeshStandardMaterial({ map: (() => { const t = noiseTex('#D7B487', 22, 7); t.repeat.set(6, 6); return t; })(), roughness: .82 }),
    wall: new T.MeshStandardMaterial({ color: '#F4E5D2', roughness: .95 }),
    pillow: new T.MeshStandardMaterial({ map: (() => { const t = noiseTex('#8A4A22', 70, 13, 128); t.repeat.set(2, 2); return t; })(), roughness: .9 }),
    filling: new T.MeshPhysicalMaterial({ color: '#FFF6E8', roughness: .35, clearcoat: .4 }),
    red: new T.MeshPhysicalMaterial({ color: '#D3171F', roughness: .32, clearcoat: .7, clearcoatRoughness: .2 }),
    white: new T.MeshPhysicalMaterial({ color: '#F7F3EE', roughness: .3, clearcoat: .5 }),
    green: new T.MeshPhysicalMaterial({ color: '#0A6E3A', roughness: .45, clearcoat: .3 }),
    ceramic: new T.MeshPhysicalMaterial({ color: '#1A9FD9', roughness: .25, clearcoat: .8 }),
  };

  // soft reddish terminator on fur (cheap subsurface look), references/library/04 recipe 3
  const wrapFur = mat => { mat.onBeforeCompile = s => { const ch = T.ShaderChunk.lights_physical_pars_fragment
      .replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;', `float rawNL = dot( geometry.normal, directLight.direction ); float dotNL = saturate( rawNL );
       float wr = saturate( ( rawNL + .25 ) / 1.25 ); vec3 irradiance = dotNL * directLight.color; vec3 soft = ( wr - dotNL ) * directLight.color * vec3( 1., .55, .35 );`)
      .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'reflectedLight.directDiffuse += ( irradiance + soft ) * BRDF_Lambert( material.diffuseColor );');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', ch); }; mat.customProgramCacheKey = () => 'wrap'; };
  [M.fur, M.furHead, M.furPlain, M.cream].forEach(wrapFur);
  // the research light: one warm key, a cool weak sky, a warm bounce from the floor side. Pass {...R3.LIGHT, bg}
  const LIGHT = { key: .78, keyCol: '#FFE9C8', hemi: .16, sky: '#DCE9F2', ground: '#9C6B43', rim: .9, bounce: .14, noTone: true };
  // ---------- lights & set ----------
  const hemi = new T.HemisphereLight('#FFF4E6', '#9C6B43', .6); scene.add(hemi);
  const key = new T.DirectionalLight('#FFF0DA', 1.6); key.position.set(-2.4, 4.2, 3.4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 3; key.shadow.camera.bottom = -2;
  key.shadow.radius = 6; key.shadow.bias = -.0004; key.shadow.normalBias = .02; scene.add(key);
  const rim = new T.DirectionalLight('#FFD39C', 1.4); rim.position.set(2.6, 2.4, -3); scene.add(rim);
  const fill = new T.PointLight('#FFE7CF', .5, 12); fill.position.set(2.2, 1.4, 3.5); scene.add(fill);
  const bounce = new T.DirectionalLight('#FFB47A', 0); bounce.position.set(2.4, .05, 1.2); scene.add(bounce);
  { const pm = new T.PMREMGenerator(renderer), es = new T.Scene(), bg = new T.BoxGeometry();
    const room = new T.Mesh(bg, new T.MeshBasicMaterial({ color: '#8C7A68', side: T.BackSide })); room.scale.set(12, 8, 12); room.position.y = 3; es.add(room);
    const panel = (x, y, z, sx, sy, sz, k, col = '#FFF3E2') => { const m = new T.Mesh(bg, new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); es.add(m); };
    panel(-3, 6.8, 2, 3, .1, 3, 2.1); panel(5.8, 3, -1, .1, 2.4, 3.2, 1.6); panel(0, 2.4, 5.8, 3.4, 2, .1, 1.0); panel(-5.8, 2, -2, .1, 1.6, 2, .8, '#FFD9B0');
    room.material.color.set('#3A322B');
    scene.environment = pm.fromScene(es, .035).texture; }
  const SET = new T.Group(); scene.add(SET);
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), M.floor); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; SET.add(floor);
  // a curved cyclorama: the wall bends into the floor, no hard seam (studio look)
  const cyc = (() => { const s = new T.Shape(); const g = new T.Group();
    const geo = new T.PlaneGeometry(30, 12, 1, 24); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 6; const bend = Math.min(v, 1.2); const ang = (bend / 1.2) * Math.PI / 2; const r = 1.2 / (Math.PI / 2);
      const y = v <= 1.2 ? r - r * Math.cos(ang) : r + (v - 1.2), z = v <= 1.2 ? -r * Math.sin(ang) : -r; p.setY(i, y); p.setZ(i, z - 3); }
    geo.computeVertexNormals(); const m = new T.Mesh(geo, M.wall); m.receiveShadow = true; g.add(m); return g; })();
  SET.add(cyc);
  scene.background = C('#F4E5D2'); scene.fog = new T.Fog('#F4E5D2', 9, 20);

  // ---------- builders ----------
  const sph = (r, mat, seg = 40) => { const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * .75)), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const at = (o, x, y, z, sx = 1, sy = 1, sz = 1) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };

  function makeCat() {
    const root = new T.Group(), body = new T.Group(), head = new T.Group(); root.add(body); body.add(head);
    const torso = at(sph(.27, M.furPlain), 0, .34, 0, 1, 1.05, .95); body.add(torso);   // 27.12: same fur as the head (the striped map read as a red sweater). 29.12: the add was swallowed by this comment, the cat had no torso
    body.add(at(sph(.17, M.cream), 0, .38, .2, 1, 1.3, .62));   // 27.12: forward, so the chest patch has a clean edge
    const haunch = s => { const m = at(sph(.15, M.furPlain), s * .17, .16, -.04, 1, 1.05, 1.25); body.add(m); body.add(at(sph(.075, M.cream), s * .21, .04, .14, 1.1, .7, 1.4)); };
    haunch(-1); haunch(1);
    const legs = [];
    for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * .1, .28, .15);
      const leg = new T.Mesh(new T.CapsuleGeometry(.062, .2, 6, 16), M.furPlain); leg.position.y = -.12; leg.castShadow = true; g.add(leg);
      g.add(at(sph(.07, M.cream, 24), 0, -.25, .03, 1, .7, 1.2)); body.add(g); legs.push(g); }
    // collar + bandana with the logo heart
    const collar = new T.Mesh(new T.TorusGeometry(.2, .045, 12, 40), M.bandana); collar.rotation.x = Math.PI / 2 - .25; collar.position.set(0, .58, .03); collar.scale.setScalar(.85); collar.castShadow = true; body.add(collar);
    const tri = new T.Mesh(new T.ConeGeometry(.16, .22, 3), M.bandana); tri.rotation.set(Math.PI, 0, 0); tri.scale.set(1, 1, .35); tri.position.set(0, .5, .17); tri.scale.multiplyScalar(.85); tri.rotation.x = Math.PI + .35; tri.castShadow = true; body.add(tri);
    const hs = new T.Shape(); hs.moveTo(0, -.035); hs.bezierCurveTo(-.06, .0, -.04, .05, 0, .025); hs.bezierCurveTo(.04, .05, .06, 0, 0, -.035);
    const heart = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: .01, bevelEnabled: false }), M.paper); heart.position.set(0, .52, .226); heart.rotation.x = -.35; body.add(heart);
    // head
    head.position.set(0, .86, .05); head.scale.setScalar(1.22); body.add(head);
    head.add(at(sph(.3, M.furHead), 0, 0, 0, 1.13, .95, .95));
    for (const s of [-1, 1]) head.add(at(sph(.13, M.furPlain, 24), s * .23, -.09, .06, 1.1, .85, .9));
    head.add(at(sph(.12, M.cream), 0, -.1, .22, 1.35, .82, .8));
    const nose = at(sph(.034, M.nose, 20), 0, -.035, .305, 1.35, .8, .8); head.add(nose);
    // eyes: iris + pupil + glint, scaled in y for blinks / squints
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(s * .125, .035, .245); e.rotation.y = s * .22;
      e.add(at(sph(.088, M.iris, 32), 0, 0, 0, 1, 1.12, .55)); const pu = at(sph(.058, M.pupil, 24), 0, 0, .03, .85, 1.2, .45); e.add(pu);
      e.add(at(sph(.016, M.glint, 12), -.025, .03, .055)); e.add(at(sph(.008, M.glint, 8), .02, -.02, .056)); head.add(e); eyes.push({ g: e, pu }); }
    // brows (little fur ridges) for expression
    const brows = []; for (const s of [-1, 1]) { const b = new T.Mesh(new T.CapsuleGeometry(.018, .07, 4, 8), M.furPlain); b.rotation.z = Math.PI / 2; b.position.set(s * .125, .19, .205); head.add(b); brows.push(b); }   // 30.12: on the skull, not floating in front of it (seen in profile)
    // mouth: a small 'w' made of two arcs, and an 'o'
    const mW = new T.Group(); for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(.028, .007, 6, 16, Math.PI), M.mouth); a.rotation.z = Math.PI; a.position.set(s * .027, -.075, .31); mW.add(a); } head.add(mW);
    const mO = at(sph(.03, M.mouth, 16), 0, -.09, .3, 1, 1.2, .5); head.add(mO);
    // whiskers
    const wm = new T.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .85 });
    for (const s of [-1, 1]) for (const k of [0, 1]) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(s * .1, -.07 - k * .025, .3), new T.Vector3(s * .36, -.04 - k * .07, .24)]); head.add(new T.Line(g, wm)); }
    // ears
    const ears = [];
    for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * .19, .2, -.01); g.rotation.z = -s * .32;
      const o = new T.Mesh(new T.ConeGeometry(.115, .22, 24), M.furPlain); o.position.y = .09; o.scale.z = .55; o.castShadow = true; g.add(o);
      const i = new T.Mesh(new T.ConeGeometry(.07, .15, 20), M.pink); i.renderOrder = 1; i.position.set(0, .07, .035); i.scale.z = .3; g.add(i); head.add(g); ears.push(g); }
    // forehead stripes
    const sm = new T.MeshStandardMaterial({ color: '#9C3E0C', roughness: .85 });
    [[0, .2, .22], [-.07, .19, .2], [.07, .19, .2]].forEach(([x, y, z], k) => { const m = at(sph(.022, sm, 12), x, y, z, 1, 2.4, .5); m.rotation.order = 'XZY'; m.rotation.x = -.82; m.rotation.z = x * 3; m.position.z -= .012; head.add(m); });
    // real eyelids: half shells that sweep over the eyeball (o.lid 0..1, o.squeeze = the lower lid of a smile)
    const lids = eyes.map(E => { const g = new T.Group(); g.scale.set(.096, .107, .064); E.g.add(g);
      const up = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), M.furHead), lo = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, TAU, Math.PI / 2, Math.PI / 2), M.furHead);
      const lash = new T.Mesh(new T.TorusGeometry(1, .05, 8, 48), M.mouth); lash.rotation.x = Math.PI / 2; up.add(lash); g.add(up); g.add(lo); return { up, lo }; });
    const tongue = at(sph(.034, new T.MeshPhysicalMaterial({ color: '#E86A78', roughness: .4, clearcoat: .5 }), 20), 0, -.12, .33); tongue.visible = false; head.add(tongue);
    // contact blob: the dark warm patch that glues him to the ground
    const bc = document.createElement('canvas'); bc.width = bc.height = 128; const bg2 = bc.getContext('2d'), gr2 = bg2.createRadialGradient(64, 64, 0, 64, 64, 64); gr2.addColorStop(0, 'rgba(58,28,14,.62)'); gr2.addColorStop(.45, 'rgba(58,28,14,.34)'); gr2.addColorStop(1, 'rgba(58,28,14,0)'); bg2.fillStyle = gr2; bg2.fillRect(0, 0, 128, 128);
    const blob = new T.Mesh(new T.PlaneGeometry(1.05, .9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false, fog: false, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(0, .006, .05); root.add(blob);
    // tail: a chain of spheres along a curve that sways
    const tail = []; for (let i = 0; i < 22; i++) { const m = sph(.055 - i * .0008, i > 18 ? M.cream : M.furPlain, 16); body.add(m); tail.push(m); }
    root.userData = { body, head, eyes, brows, mW, mO, ears, legs, tail, torso, lids, tongueC: tongue, blob, torsoS: torso.scale.clone() };
    return root;
  }
  // pose: {x, z, yaw, hop, squash, headTilt, headYaw, headNod, ear:[l,r], eyes:'open|wide|half|closed|happy', look:[x,y], mouth:'smile|o|flat', pawUp, tail, tailAmp, scale}
  function poseCat(cat, o = {}) {
    const u = cat.userData; cat.position.set(o.x || 0, (o.hop || 0) * .35, o.z || 0); cat.rotation.y = o.yaw || 0; const sc = o.scale || 1;
    const sq = o.squash || 0; cat.scale.set(sc * (1 + sq * .1), sc * (1 - sq * .13), sc * (1 + sq * .1));
    u.head.rotation.set((o.headNod || 0) + (o.rear || 0) * .8, o.headYaw || 0, o.headTilt || 0);
    const e = o.eyes || 'open'; let ys = typeof o.eyeK === 'number' ? o.eyeK : ({ open: 1, wide: 1.22, half: .5, closed: .08, happy: .1 }[e] ?? 1);
    // eyelids (cat): eyeK below 1 becomes a lid, never a squashed eyeball
    let lidK = 0; if (u.lids) { lidK = Math.max(clamp(o.lid ?? (1 - Math.min(1, ys))), o.autoBlink === false || o.t == null ? 0 : blinkK(o.t, o.blinkSeed || 1)); const q = o.squeeze || 0; ys = Math.max(1, ys);
      u.lids.forEach(L => { L.up.rotation.x = lerp(-.95, .42, lidK); L.lo.rotation.x = lerp(1.0, .5, Math.max(lidK, q * .8)); });
      u.eyes.forEach(E => E.g.children.forEach(c => { if (c.material === M.glint) c.scale.setScalar(Math.max(.001, 1 - inv(.12, .5, lidK))); })); }
    else if (o.t != null) ys *= 1 - .92 * blinkK(o.t, o.blinkSeed || 1);
    if (u.tongueC) { const tg = o.tongue || 0; u.tongueC.visible = tg > .02; u.tongueC.position.set(0, -.1 - .02 * tg, .3 + .03 * tg); u.tongueC.scale.set(1.15, 1.7 * Math.max(.2, tg), .6); }
    if (u.blob) { const air = o.air || 0; u.blob.position.y = .006 - air / sc; u.blob.material.opacity = (o.blob ?? 1) * lerp(1, .15, clamp(air * 2.2)); const bs = 1 + .35 * clamp(air * 2); u.blob.scale.set(bs, bs, 1); }
    if (o.t != null && u.torso && u.torsoS) { const b = 1 + .016 * Math.sin(o.t * TAU / 3); u.torso.scale.set(u.torsoS.x * b, u.torsoS.y * b, u.torsoS.z * (1 + .008 * Math.sin(o.t * TAU / 3))); }
    const rear = o.rear || 0; u.body.rotation.x = -rear * .95; u.body.position.y = rear * .06; u.body.position.z = -rear * .12;
    if (o.stretch) { const s2 = o.stretch; cat.scale.z *= 1 + .22 * s2; cat.scale.y *= 1 - .1 * s2; }
    u.eyes.forEach((E, i) => { E.g.scale.set(e === 'wide' ? 1.12 : 1, ys, 1); E.g.position.y = .035 + (e === 'happy' ? .012 : 0);
      const lk = o.look || [0, 0]; E.pu.position.x = lk[0] * .022; E.pu.position.y = lk[1] * .022; if (u.lids) E.pu.position.z = .03 - .016 * inv(.3, .9, lidK); E.pu.scale.set(e === 'wide' ? .7 : .85, e === 'wide' ? 1.0 : 1.2, .45); });
    const br = o.brow || 0; u.brows.forEach((b, i) => { b.position.y = .19 + br * .02; b.rotation.z = Math.PI / 2 + (i ? -1 : 1) * br * .35; });
    const m = o.mouth || 'smile'; u.mW.visible = m !== 'o'; u.mO.visible = m === 'o'; u.mW.scale.set(m === 'grin' ? 1.3 : 1, m === 'flat' ? .4 : (m === 'grin' ? 1.4 : 1), 1);
    if (typeof o.mouthO === 'number') { const k = clamp(o.mouthO); u.mO.visible = k > .03; u.mO.scale.set(.4 + .6 * k, (.4 + .8 * k) * 1.2, .5); u.mW.visible = k < .5; }
    if (typeof o.grin === 'number') u.mW.scale.set(1 + .3 * o.grin, 1 + .4 * o.grin, 1);
    const er = o.ear || [0, 0]; u.ears[0].rotation.z = .32 + er[0]; u.ears[1].rotation.z = -.32 - er[1];
    u.legs[1].rotation.x = -(o.pawUp || 0) * 1.6; u.legs[0].rotation.x = -(o.pawUpL || 0) * 1.6;
    const ph = o.tail || 0, amp = o.tailAmp ?? .35, up = o.tailUp || 0;
    const drag = o.yawF ? Anim.chainFollow(o.yawF, o.lt, u.tail.length).map(v => v - o.yawF(o.lt)) : null;
    if (o.yawF) { const d = Anim.springFollow(o.yawF, o.lt, { freq: 3, zeta: .4 }) - o.yawF(o.lt); u.ears[0].rotation.z += d * .5; u.ears[1].rotation.z += d * .5; }
    u.tail.forEach((s, i) => { const k = i / (u.tail.length - 1); const sw = Math.sin(ph - k * 2) * amp * k + (drag ? drag[i] * 1.1 * k : 0);
      s.position.set(lerp(-.05 - k * .28, -.02 + k * k * .06, up) + sw * .4, .12 + k * lerp(.5, .82, up) + Math.sin(k * 2.4) * .1 * (1 - up), -.26 - Math.sin(k * 2.5) * .1 * (1 - up) + sw * .2); });
  }

  // ---------- the dog (17.12.2026): golden, floppy ears, long muzzle, orange collar. Posed with poseDog (same options as poseCat + tongue) ----------
  const DM = {
    fur: new T.MeshPhysicalMaterial({ map: noiseTex('#E2A85C', 18, 21, 256), roughness: .85, sheen: .4, sheenColor: C('#FFE2B0'), sheenRoughness: .6 }),
    furD: new T.MeshPhysicalMaterial({ color: '#A8652B', roughness: .85, sheen: .3, sheenColor: C('#FFC98A'), sheenRoughness: .6 }),
    light: new T.MeshPhysicalMaterial({ color: '#F8E6C6', roughness: .85, sheen: .3, sheenColor: C('#FFFFFF'), sheenRoughness: .6 }),
    nose: new T.MeshPhysicalMaterial({ color: '#1E1512', roughness: .3, clearcoat: .8 }),
    iris: new T.MeshPhysicalMaterial({ color: '#6B3A17', roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }),
    collar: new T.MeshPhysicalMaterial({ color: '#E8641E', roughness: .5, clearcoat: .3 }),
    tag: new T.MeshPhysicalMaterial({ color: '#FFC83D', roughness: .25, metalness: .6 }),
    tongue: new T.MeshPhysicalMaterial({ color: '#E86A78', roughness: .4, clearcoat: .5 }),
  };
  function makeDog() {
    const root = new T.Group(), body = new T.Group(), head = new T.Group(); root.add(body);
    const torso = at(sph(.29, DM.fur), 0, .36, -.05, 1, .98, 1.15); body.add(torso);
    body.add(at(sph(.18, DM.light), 0, .4, .17, 1, 1.25, .6));
    const haunch = s => { body.add(at(sph(.16, DM.fur), s * .17, .17, -.1, 1, 1.05, 1.3)); body.add(at(sph(.08, DM.light), s * .21, .04, .12, 1.1, .7, 1.5)); };
    haunch(-1); haunch(1);
    const legs = [];
    for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * .11, .3, .16);
      const leg = new T.Mesh(new T.CapsuleGeometry(.068, .22, 6, 16), DM.fur); leg.position.y = -.13; leg.castShadow = true; g.add(leg);
      g.add(at(sph(.078, DM.light, 24), 0, -.27, .04, 1, .7, 1.25)); body.add(g); legs.push(g); }
    const collar = new T.Mesh(new T.TorusGeometry(.2, .04, 12, 40), DM.collar); collar.rotation.x = Math.PI / 2 - .25; collar.position.set(0, .6, .03); collar.scale.setScalar(.88); collar.castShadow = true; body.add(collar);
    const tg = new T.Mesh(new T.CylinderGeometry(.045, .045, .012, 24), DM.tag); tg.rotation.x = Math.PI / 2 - .3; tg.position.set(0, .5, .2); body.add(tg);
    head.position.set(0, .88, .07); head.scale.setScalar(1.18); body.add(head);
    head.add(at(sph(.29, DM.fur), 0, 0, 0, 1.05, .98, 1));
    head.add(at(sph(.17, DM.light), 0, -.1, .24, 1.0, .74, 1.3));               // muzzle
    const nose = at(sph(.052, DM.nose, 24), 0, -.05, .41, 1.3, .9, .9); head.add(nose);
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(s * .12, .07, .245); e.rotation.y = s * .25;
      e.add(at(sph(.07, DM.iris, 32), 0, 0, 0, 1, 1.1, .55)); const pu = at(sph(.05, M.pupil, 24), 0, 0, .025, .9, 1.1, .45); e.add(pu);
      e.add(at(sph(.016, M.glint, 12), -.022, .026, .045)); e.add(at(sph(.008, M.glint, 8), .018, -.018, .047)); head.add(e); eyes.push({ g: e, pu }); }
    const brows = []; for (const s of [-1, 1]) { const b = new T.Mesh(new T.CapsuleGeometry(.02, .06, 4, 8), DM.furD); b.rotation.z = Math.PI / 2; b.position.set(s * .12, .19, .24); head.add(b); brows.push(b); }
    const mW = new T.Group(); for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(.04, .008, 6, 16, Math.PI), M.mouth); a.rotation.z = Math.PI; a.position.set(s * .04, -.15, .35); mW.add(a); } head.add(mW);
    const mO = at(sph(.045, M.mouth, 16), 0, -.17, .34, 1, 1.1, .5); head.add(mO);
    const tongue = at(sph(.05, DM.tongue, 20), 0, -.21, .33, .9, 1.4, .45); head.add(tongue);
    const ears = [];
    for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * .27, .17, .02);
      const inner = new T.Group(); inner.rotation.z = -s * .32; g.add(inner);       // cancels poseCat's base cat-ear angle
      const o = at(sph(.15, DM.furD, 24), s * .09, -.17, .02, .6, 1.35, .35); o.rotation.z = s * .3; o.rotation.y = s * .35; inner.add(o); head.add(g); ears.push(g); }
    const tail = []; for (let i = 0; i < 8; i++) { const m = sph(.055 - i * .004, i > 6 ? DM.light : DM.fur, 16); body.add(m); tail.push(m); }
    root.userData = { body, head, eyes, brows, mW, mO, ears, legs, tail, torso, tongue, dog: true, torsoS: torso.scale.clone() };
    return root;
  }
  function poseDog(dog, o = {}) {
    poseCat(dog, o); const u = dog.userData;
    u.tongue.visible = !!o.tongue; u.tongue.position.y = -.21 - (o.tongue || 0) * .03;
    u.head.position.y = .88 - (o.headDrop || 0) * .3; u.head.position.z = .07 + (o.headDrop || 0) * .18;
    const ph = o.tail || 0, amp = o.tailAmp ?? .35;            // a short thick tail that curls up and wags side to side
    u.tail.forEach((s, i) => { const k = i / (u.tail.length - 1), sw = Math.sin(ph * 1.4 - k * 1.2) * amp * k;
      s.position.set(sw * .45, .38 + k * .26, -.38 - k * .1 + k * k * .06); });
  }
  // a stand-up pouch (the real catalog photo on its front); img region = [x0,y0,x1,y1] in 0..1 of the photo
  function makeBag(img, o = {}) {
    const g = new T.Group(), w = o.w || .62, h = o.h || .78, d = o.d || .2;
    const c = document.createElement('canvas'); c.width = 768; c.height = 960; const cx = c.getContext('2d');
    const [x0, y0, x1, y1] = o.crop || [0, 0, 1, 1];
    cx.fillStyle = o.bg || '#7A3E8C'; cx.fillRect(0, 0, 768, 960);
    if (img) cx.drawImage(img, x0 * img.width, y0 * img.height, (x1 - x0) * img.width, (y1 - y0) * img.height, 0, 0, 768, 960);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    const geo = new T.BoxGeometry(w, h, d, 24, 24, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const ex = 1 - Math.pow(Math.abs(x) / (w / 2), 2), ey = 1 - Math.pow((y + h / 2) / h, 3) * .85;   // pillowed middle, flat crimped top
      p.setZ(i, z * Math.max(.08, Math.sqrt(Math.max(0, ex)) * ey)); }
    geo.computeVertexNormals();
    const side = new T.MeshPhysicalMaterial({ color: o.side || '#6E3680', roughness: .35, clearcoat: .6 });
    const face = new T.MeshPhysicalMaterial({ map: tex, roughness: .3, clearcoat: .7, clearcoatRoughness: .15 });
    const m = new T.Mesh(geo, [side, side, side, side, face, side]); m.castShadow = true; m.receiveShadow = true; m.position.y = h / 2; g.add(m);
    g.userData = { m }; return g;
  }
  // a rainy window on the back wall: canvas texture redrawn every frame (drops sliding down the glass)
  function makeWindow(o = {}) {
    const g = new T.Group(), c = document.createElement('canvas'); c.width = 512; c.height = 640; const cx = c.getContext('2d');
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    const glass = new T.Mesh(new T.PlaneGeometry(1.6, 2), new T.MeshBasicMaterial({ map: tex })); g.add(glass);
    const fm = new T.MeshStandardMaterial({ color: '#FFF4EA', roughness: .6 });
    for (const [x, y, w, h] of [[0, 1.04, 1.76, .1], [0, -1.04, 1.86, .14], [-.84, 0, .1, 2.14], [.84, 0, .1, 2.14], [0, 0, .06, 2], [0, .1, 1.6, .06]]) { const b = new T.Mesh(new T.BoxGeometry(w, h, .08), fm); b.position.set(x, y, .04); b.castShadow = true; g.add(b); }
    g.userData.draw = (t, k = 1) => { const gr = cx.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#5D7484'); gr.addColorStop(1, '#8FA3AE'); cx.fillStyle = gr; cx.fillRect(0, 0, 512, 640);
      const R = rng(9); cx.strokeStyle = 'rgba(235,245,250,.55)'; cx.lineWidth = 2;
      for (let i = 0; i < 90 * k; i++) { const x = R() * 560 - 20, sp = 600 + R() * 500, y = ((R() * 700 + t * sp) % 760) - 60; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 10, y + 38); cx.stroke(); }
      cx.fillStyle = 'rgba(240,248,252,.5)'; const R2 = rng(4); for (let i = 0; i < 26; i++) { const x = R2() * 512, y = (R2() * 640 + t * 40 * (0.3 + R2())) % 660; cx.beginPath(); cx.ellipse(x, y, 4, 6, 0, 0, 6.28); cx.fill(); }
      tex.needsUpdate = true; };
    return g;
  }
  // a chewed slipper
  function makeSlipper(col = '#1A9FD9') {
    const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: col, roughness: .7, sheen: .5, sheenColor: C('#ffffff') });
    const sole = at(new T.Mesh(new T.CapsuleGeometry(.09, .26, 6, 16), new T.MeshStandardMaterial({ color: '#F4EDE2', roughness: .8 })), 0, .03, 0, 1, .35, 1); sole.rotation.x = Math.PI / 2; sole.castShadow = true; g.add(sole);
    const top = at(sph(.11, m), 0, .07, .07, 1, .55, 1.3); g.add(top);
    for (let i = 0; i < 4; i++) { const b = at(sph(.018, M.mouth, 10), -.06 + i * .04, .11, .18 - (i % 2) * .02, 1, .6, 1); g.add(b); }   // bite marks
    return g;
  }

  // the product: a Premio-style red tub; lid = the real catalog photo, masked to the round lid
  function lidTexture(img, o = {}) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    const cx = (o.cx ?? .47) * img.width, cy = (o.cy ?? .45) * img.height, r = (o.r ?? .335) * img.width;
    g.fillStyle = o.bg || '#D3171F'; g.fillRect(0, 0, 1024, 1024);
    g.save(); g.beginPath(); g.arc(512, 512, 512, 0, Math.PI * 2); g.clip(); g.drawImage(img, cx - r, cy - r, 2 * r, 2 * r, 0, 0, 1024, 1024); g.restore();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function makeTub(img, o = {}) {
    const g = new T.Group(), R = .36, h = .2;
    const side = new T.Mesh(new T.CylinderGeometry(R, R * .86, h, 64, 1, true), M.red); side.position.y = h / 2; side.castShadow = true; g.add(side);
    const band = new T.Mesh(new T.CylinderGeometry(R * .985, R * .93, h * .45, 64, 1, true), M.white); band.position.y = h * .42; g.add(band);
    const rimM = new T.Mesh(new T.TorusGeometry(R * 1.01, .018, 10, 64), M.red); rimM.rotation.x = Math.PI / 2; rimM.position.y = h; rimM.castShadow = true; g.add(rimM);
    const lid = new T.Mesh(new T.CircleGeometry(R * 1.02, 64), new T.MeshPhysicalMaterial({ map: img ? lidTexture(img, o) : null, color: img ? '#ffffff' : '#D3171F', roughness: .25, clearcoat: .9, clearcoatRoughness: .12 }));
    lid.rotation.x = -Math.PI / 2; lid.rotation.z = o.spin ?? 0; lid.position.y = h + .002; g.add(lid);
    const bottom = new T.Mesh(new T.CircleGeometry(R * .86, 48), M.red); bottom.rotation.x = Math.PI / 2; g.add(bottom);
    g.userData = { lid, h }; return g;
  }
  // a crunchy treat pillow; open = 0..1 splits it to show the soft filling
  // a crunchy treat pillow (puffy square cushion, crimped edges); open = 0..1 splits it to show the soft filling
  function pillowHalf(sign) {
    const hx = .11, hy = .07, hz = .09, geo = new T.BoxGeometry(hx, hy * 2, hz * 2, 10, 6, 12), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) + sign * hx / 2, y = p.getY(i), z = p.getZ(i);
      const e = Math.max(Math.abs(x) / hx, Math.abs(z) / hz); y *= (1 - .88 * Math.pow(e, 2.2)); x *= 1 - .04 * Math.abs(y) / hy;
      p.setXYZ(i, x - sign * hx / 2, y, z); }
    geo.computeVertexNormals(); const m = new T.Mesh(geo, M.pillow); m.castShadow = true; m.receiveShadow = true; m.position.x = sign * hx / 2; return m;
  }
  function makePillow(o = {}) {
    const g = new T.Group(), a = new T.Group(), b = new T.Group();
    a.add(pillowHalf(-1)); b.add(pillowHalf(1));
    const fillM = at(sph(.045, M.filling, 24), 0, 0, 0, .5, .8, 1.6); g.add(a); g.add(b); g.add(fillM);
    g.userData = { a, b, fillM }; return g;
  }
  function openPillow(p, k) { const u = p.userData; u.a.position.x = -k * .05; u.b.position.x = k * .05; u.a.rotation.z = k * .35; u.b.rotation.z = -k * .35; u.fillM.visible = true; u.fillM.scale.set(.5 + k * .5, .8 + k * .15, 1.6); }
  function makeBowl(mat = M.ceramic) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(.18 + Math.sin(t * Math.PI / 2) * .14, t * .14)); }
    pts.push(new T.Vector2(.3, .145), new T.Vector2(.27, .14), new T.Vector2(.17, .03));
    const m = new T.Mesh(new T.LatheGeometry(pts, 48), mat); m.castShadow = true; m.receiveShadow = true; return m;
  }

  // blink: 3-5 frames closing, short hold, 2-4 opening, every 2.4-4 s (deterministic per seed)
  function blinkK(t, seed = 1) { const R = rng(seed * 7 + 3); let a = .7 + R() * 1.2; while (a < t + .5) { if (t >= a && t < a + .3) return Anim.blinkAt(t, a);   // asymmetric 9-frame blink (Disney Research)
      a += 2.4 + R() * 1.6; } return 0; }
  // rounded box: every vertex pushed out from an inner box by r (soft upholstery, no hard edges)
  function roundBox(w, h, d, r, seg = 10) { const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3();
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.lengthSq() > 1e-9) n.normalize().multiplyScalar(r); v.copy(c).add(n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; }
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  // a velvet sofa (forest green) with a scratched right arm: shredded threads + stuffing tufts (userData.fluff to animate)
  function makeSofa(o = {}) {
    const g = new T.Group(), fab = new T.MeshPhysicalMaterial({ map: (() => { const t = noiseTex(o.col || '#0E5A35', 26, 21); t.repeat.set(3, 3); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })(), roughness: .92, sheen: 1, sheenColor: C('#7ED3A2'), sheenRoughness: .45 });
    const wood = new T.MeshStandardMaterial({ color: '#5A3A22', roughness: .55 });
    g.add(mesh(roundBox(2.7, .34, 1.0, .08), fab, 0, .33, 0));
    for (const s of [-1, 1]) g.add(mesh(roundBox(1.12, .2, .82, .09), fab, s * .58, .6, .07));
    g.add(mesh(roundBox(2.7, .82, .3, .12), fab, 0, .84, -.38));
    for (const s of [-1, 1]) for (const z of [-.38, .38]) g.add(mesh(new T.CylinderGeometry(.035, .025, .16, 12), wood, s * 1.22, .08, z));
    const arms = []; for (const s of [-1, 1]) { const a = new T.Group(); a.position.set(s * 1.28, 0, 0);
      a.add(mesh(roundBox(.28, .5, 1.02, .1), fab, 0, .45, 0)); const roll = mesh(new T.CapsuleGeometry(.17, .78, 8, 24), fab, 0, .72, .02); roll.rotation.x = Math.PI / 2; a.add(roll); g.add(a); arms.push(a); }
    // damage on the right arm's front face (x>0): pale torn stripes + loose threads + stuffing
    const torn = new T.MeshStandardMaterial({ color: '#5E9C78', roughness: .95 }), thread = new T.MeshStandardMaterial({ color: '#2C7A4E', roughness: .9 });
    const R = rng(5), dmg = new T.Group(); dmg.position.set(1.28, 0, .52); g.add(dmg);
    for (let i = 0; i < 4; i++) { const m = mesh(new T.BoxGeometry(.012, .22 + R() * .1, .008), torn, -.08 + i * .05, .56 + R() * .05, .005); m.rotation.z = (R() - .5) * .2; dmg.add(m); }
    for (let i = 0; i < 14; i++) { const th = mesh(new T.CylinderGeometry(.004, .003, .08 + R() * .12, 5), thread, -.12 + R() * .24, .34 + R() * .1, .03); th.rotation.set(R() * .5, 0, (R() - .5) * .9); dmg.add(th); }
    const fluff = []; for (let i = 0; i < 4; i++) { const f = sph(.022 + R() * .014, M.filling, 14); f.scale.set(1.3, .8, 1); f.position.set(-.06 + R() * .14, .64 + R() * .1, .05); dmg.add(f); fluff.push(f); }
    g.userData = { arms, dmg, fluff, fab }; return g;
  }
  // a cat scratching post: carpeted base, sisal-rope post, carpeted top, a pom-pom on a string (generic shape, no brand)
  function makeScratcher(o = {}) {
    const g = new T.Group(), H = o.h || 1.15;
    const carpet = new T.MeshPhysicalMaterial({ map: (() => { const t = noiseTex(o.carpet || '#E8D4B4', 30, 31); t.repeat.set(2, 2); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })(), roughness: .95, sheen: .8, sheenColor: C('#FFFFFF'), sheenRoughness: .6 });
    const sc = document.createElement('canvas'); sc.width = 64; sc.height = 512; const sx = sc.getContext('2d'); sx.fillStyle = '#C9A06A'; sx.fillRect(0, 0, 64, 512);
    for (let y = 0; y < 512; y += 8) { const gr = sx.createLinearGradient(0, y, 0, y + 8); gr.addColorStop(0, '#8E6A3C'); gr.addColorStop(.45, '#E2BE88'); gr.addColorStop(1, '#8E6A3C'); sx.fillStyle = gr; sx.fillRect(0, y, 64, 8); }
    const st2 = new T.CanvasTexture(sc); st2.encoding = T.sRGBEncoding; st2.wrapS = st2.wrapT = T.RepeatWrapping; st2.repeat.set(3, 3); st2.anisotropy = 8;
    const sisal = new T.MeshStandardMaterial({ map: st2, roughness: .95 });
    g.add(mesh(roundBox(.72, .09, .72, .035), carpet, 0, .045, 0));
    g.add(mesh(new T.CylinderGeometry(.115, .115, H, 40, 1), sisal, 0, .09 + H / 2, 0));
    g.add(mesh(roundBox(.5, .07, .5, .03), carpet, 0, .09 + H + .035, 0));
    const pom = new T.Group(); pom.position.set(.2, .09 + H, .2); g.add(pom);
    const str = mesh(new T.CylinderGeometry(.006, .006, .3, 6), new T.MeshStandardMaterial({ color: '#F4EDE2' }), 0, -.15, 0); pom.add(str);
    const ball = sph(.055, new T.MeshPhysicalMaterial({ color: '#E8641E', roughness: .95, sheen: 1, sheenColor: C('#FFC08A') }), 20); ball.position.y = -.33; pom.add(ball);
    g.userData = { pom, top: .09 + H + .07 }; return g;
  }

  // ---------- camera from the 2D engine's cam {x,y,z,r} ----------
  // base: {pos:[x,y,z], look:[x,y,z], fov}. The 2D cam's drift / zoom / roll / angle snaps map onto it.
  const V = (a) => new T.Vector3(a[0], a[1], a[2]);
  function setCam(cam2d, base = {}) {
    const pos = V(base.pos || [0, 1.05, 6.2]), look = V(base.look || [0, .75, 0]);
    const dir = pos.clone().sub(look); const dist = dir.length() / (cam2d ? cam2d.z : 1); dir.normalize();
    const dx = cam2d ? (cam2d.x - 540) / 540 * .55 : 0, dy = cam2d ? -(cam2d.y - 960) / 960 * .9 : 0;
    const l2 = look.clone().add(new T.Vector3(dx, dy, 0));
    camera.position.copy(l2.clone().add(dir.multiplyScalar(dist)));
    camera.fov = base.fov || 30; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(l2);
    camera.rotateZ(-(cam2d ? cam2d.r || 0 : 0) * 1.0);
  }
  // world point -> canvas pixels (to pin 2D labels onto 3D things)
  function toScreen(x, y, z) { const v = new T.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

  // ---------- frame ----------
  const live = new T.Group(); scene.add(live);
  function frame(ctx, cam2d, base, o = {}) {
    if (o.bg) { scene.background = C(o.bg); M.wall.color.set(o.wall || o.bg); scene.fog.color.set(o.bg); } else { scene.background = C('#F4E5D2'); M.wall.color.set('#F4E5D2'); scene.fog.color.set('#F4E5D2'); }
    key.color.set(o.keyCol || '#FFF0DA'); hemi.color.set(o.sky || '#FFF4E6'); hemi.groundColor.set(o.ground || '#9C6B43'); bounce.intensity = o.bounce || 0;
    key.intensity = o.key ?? 1.6; hemi.intensity = o.hemi ?? (scene.environment ? .32 : .6); rim.intensity = o.rim ?? 1.4; M.floor.color.set(o.floor || '#FFFFFF');
    renderer.toneMapping = o.noTone ? T.NoToneMapping : T.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? .9;   // NoToneMapping keeps the brand orange (ACES turns it peach)
    setCam(cam2d, base);
    renderer.render(scene, camera);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(renderer.domElement, 0, 0, W, H); ctx.restore();
  }
  // keep only the objects a shot wants visible
  function show(...objs) { live.children.slice().forEach(c => live.remove(c)); objs.filter(Boolean).forEach(o => live.add(o)); }
  return { T, scene, camera, renderer, M, LIGHT, bounce, key, rim, hemi, makeCat, poseCat, makeDog, poseDog, makeBag, makeWindow, makeSlipper, makeTub, makePillow, openPillow, makeBowl, makeSofa, makeScratcher, roundBox, blinkK, setCam, toScreen, frame, show, sph, at };
})();

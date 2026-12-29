// ============================================================
//  "Guess... what is he telling you?"  ·  3D (R3)  ·  story reel, concept 4 (מה הוא באמת אומר?)  ·  29.12.2026
//  A huge face, eye contact, one slow blink already happening at frame 0. A three-option quiz (tired / bored / ignoring you).
//  BUT (light change): he does it again, slowly. Answer after ~50%: a slow blink is like a smile. Tip: blink back slowly
//  (the viewer's own eyelids close over the lens), offer a hand, he comes and sniffs. Lick treat from the hand. Store.
//  One soft camera move per shot, new framing = cut, every face channel keyframed, no grey, no whip, no double figure.
// ============================================================
SERIES({ badge: 'מה הוא אומר?', look: 'editorial', plate: true });
MEDIA({});

const T3 = R3.T, MM = R3.M, MAT = R3.makeCat(), SOFA = R3.makeSofa({ col: '#E3C08C' });
SOFA.userData.dmg.visible = false; SOFA.userData.fab.sheenColor = new T3.Color('#FFE9C8');
R3.scene.traverse(o => { if (o.isPointLight) o.intensity = .12; });
R3.hemi.color.set('#FFF8EE'); MM.wall.envMapIntensity = 1.25; MM.floor.envMapIntensity = .95; R3.key.shadow.radius = 9;
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new T3.Mesh(R3.roundBox(w, h, d, Math.min(w, h, d) * .3, 6), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const cyl = (r1, r2, h, mat, x = 0, y = 0, z = 0) => { const m = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, 40), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const cap = (r, l, mat, x = 0, y = 0, z = 0) => { const m = new T3.Mesh(new T3.CapsuleGeometry(r, l, 8, 24), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };

// ---- real eyelids: half shells that sweep over the eyeball (a slow blink is the whole story, a squashed eye would ruin it) ----
const LIDS = MAT.userData.eyes.map(E => {
  const g = new T3.Group(); g.scale.set(.096, .107, .064); E.g.add(g);
  const up = new T3.Mesh(new T3.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), MM.furHead), lo = new T3.Mesh(new T3.SphereGeometry(1, 40, 20, 0, TAU, Math.PI / 2, Math.PI / 2), MM.furHead);
  const lash = new T3.Mesh(new T3.TorusGeometry(1.0, .05, 8, 48), MM.mouth); lash.rotation.x = Math.PI / 2; up.add(lash);
  g.add(up); g.add(lo); return { up, lo };
});
const TONGUE = R3.sph(.034, new T3.MeshPhysicalMaterial({ color: '#E86A78', roughness: .4, clearcoat: .5 }), 20); MAT.userData.head.add(TONGUE);
// o.lid 0..1 (1 = closed), o.squeeze 0..1 (lower lid pushes up: a smiling eye), o.tongue 0..1
function pose(o) {
  R3.poseCat(MAT, { ...o, eyes: 'open', eyeK: 1 });
  const auto = o.autoBlink === false ? 0 : R3.blinkK(o.t, o.blinkSeed || 1), k = Math.max(clamp(o.lid || 0), auto), q = o.squeeze || 0;
  MAT.userData.eyes.forEach(E => E.g.scale.set(1, 1, 1));
  MAT.userData.eyes.forEach(E => E.g.children.forEach(c => { if (c.material === MM.glint) c.scale.setScalar(Math.max(.001, 1 - inv(.12, .5, k))); }));
  MAT.userData.eyes.forEach(E => { E.pu.position.z = .03 - .016 * inv(.3, .9, k); });
  LIDS.forEach(L => { L.up.rotation.x = lerp(-.95, .42, k); L.lo.rotation.x = lerp(1.0, .5, Math.max(k, q * .8)); });
  MAT.position.y += o.y || 0;
  const tg = o.tongue || 0; TONGUE.visible = tg > .02; TONGUE.position.set(0, -.1 - .02 * tg, .3 + .03 * tg); TONGUE.scale.set(1.15, 1.7 * Math.max(.2, tg), .6);
}

// ---- set dressing: a framed picture with the shop's heart, a floor lamp ----
const FRAME = new T3.Group(); {
  FRAME.add(box(.86, 1.02, .05, new T3.MeshStandardMaterial({ color: '#7A4B26', roughness: .5 })));
  const c = document.createElement('canvas'); c.width = 512; c.height = 620; const g = c.getContext('2d'); g.fillStyle = '#FFF4EA'; g.fillRect(0, 0, 512, 620);
  const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding;
  const p = new T3.Mesh(new T3.PlaneGeometry(.72, .88), new T3.MeshStandardMaterial({ map: tex, roughness: .7 })); p.position.z = .03; FRAME.add(p);
  FRAME.userData.paint = () => { if (!IMG.emblem || FRAME.userData.done) return; const e = IMG.emblem, w = 330, h = w * e.height / e.width; g.drawImage(e, 256 - w / 2, 310 - h / 2, w, h); tex.needsUpdate = true; FRAME.userData.done = 1; };
}
const LAMP = new T3.Group(); {
  const br = new T3.MeshStandardMaterial({ color: '#B98A3E', roughness: .35, metalness: .5 }); LAMP.add(cyl(.18, .2, .05, br, 0, .025)); LAMP.add(cyl(.018, .018, 1.75, br, 0, .9));
  const sh = new T3.Mesh(new T3.CylinderGeometry(.17, .28, .36, 48, 1, true), new T3.MeshStandardMaterial({ color: '#FFE2A6', emissive: '#FFC768', emissiveIntensity: .55, side: T3.DoubleSide, roughness: .8 })); sh.position.y = 1.86; LAMP.add(sh);
}
// ---- the lick treat: a plain unlabelled stick sachet (no invented packaging), torn at the top with the paste showing ----
const WRAP = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 1300; const g = c.getContext('2d'); g.fillStyle = '#1A9FD9'; g.fillRect(0, 0, 256, 1300); g.fillStyle = '#FFF4EA'; g.fillRect(0, 0, 256, 120); g.fillRect(0, 1210, 256, 90);
  const fish = (y, k) => { g.save(); g.translate(128, y); g.rotate(-.35); g.scale(k, k); g.fillStyle = '#FFF4EA'; g.beginPath(); g.ellipse(-8, 0, 62, 34, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(42, 0); g.lineTo(92, -34); g.lineTo(92, 34); g.fill(); g.fillStyle = '#16261C'; g.beginPath(); g.arc(-42, -8, 7, 0, TAU); g.fill(); g.restore(); };
  fish(300, 1.1); fish(560, 1.1); fish(820, 1.1); fish(1080, 1.1); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; })();
function makeStick() { const g = new T3.Group(), side = new T3.MeshPhysicalMaterial({ color: '#1A9FD9', roughness: .4, clearcoat: .5 }), face = new T3.MeshPhysicalMaterial({ map: WRAP, roughness: .38, clearcoat: .55 });
  const geo = new T3.BoxGeometry(.17, .8, .1, 12, 40, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), ex = Math.sqrt(Math.max(0, 1 - Math.pow(x / .088, 2))), ey = clamp((.41 - Math.abs(y)) / .13); p.setZ(i, p.getZ(i) * Math.max(.07, ex * (y > 0 ? Math.max(.55, ey) : ey))); } geo.computeVertexNormals();
  const m = new T3.Mesh(geo, [side, side, side, side, face, face]); m.castShadow = true; g.add(m);
  const pm = new T3.MeshPhysicalMaterial({ color: '#E58F73', roughness: .28, clearcoat: .9 }), paste = new T3.Group(); [[.07, 0], [.056, .045], [.036, .085], [.017, .115]].forEach(([q, y]) => { const b = R3.sph(q, pm, 24); b.scale.y = .62; b.position.y = y; paste.add(b); }); paste.position.y = .4; g.add(paste); g.userData = { paste }; return g; }
const STICK = makeStick(), STICK2 = makeStick(), STICK3 = makeStick(), STICK4 = makeStick();
// ---- the viewer's hand, reaching in from below: green sleeve, fist, one finger out (fingertip at the group origin) ----
const HAND = new T3.Group(); { const sk = new T3.MeshPhysicalMaterial({ color: '#D99A6C', roughness: .6, sheen: .3, sheenColor: new T3.Color('#FFD0B0') }), sl = new T3.MeshPhysicalMaterial({ color: '#0A6E3A', roughness: .85, sheen: .6, sheenColor: new T3.Color('#7FE0A8') });
  const palm = R3.sph(.17, sk); palm.position.set(.09, -.5, -.03); palm.scale.set(1.12, 1.2, .62); HAND.add(palm);
  // open hand (offered): four fingers, slightly fanned, and a thumb
  const open = new T3.Group(), fist = new T3.Group(); HAND.add(open); HAND.add(fist); HAND.userData = { open, fist };
  [[-.04, -.22, .13, .17], [.045, -.17, .03, .2], [.13, -.18, -.06, .19], [.205, -.25, -.17, .14]].forEach(([x, y, rz, l]) => { const f = cap(.045, l, sk, x, y, 0); f.rotation.z = rz; open.add(f); });
  const t1 = cap(.048, .15, sk, -.12, -.44, .03); t1.rotation.z = .75; open.add(t1);
  // closed hand (holding the stick at x = .09): four stacked fingers wrap in front of it, the thumb crosses from the other side
  for (let i = 0; i < 4; i++) { const f = cap(.046, .17 - i * .015, sk, .11, -.36 - i * .085, .13); f.rotation.z = Math.PI / 2 + .06; f.rotation.y = .12; fist.add(f); }
  const t2 = cap(.05, .13, sk, -.02, -.33, .14); t2.rotation.z = -.95; fist.add(t2);
  const arm = cap(.12, .5, sk, .11, -.92, -.02); HAND.add(arm); const sv = cyl(.165, .19, 1.4, sl, .12, -1.55, -.02); HAND.add(sv); const cuff = new T3.Mesh(new T3.TorusGeometry(.165, .035, 12, 40), sl); cuff.rotation.x = Math.PI / 2; cuff.position.set(.12, -.86, -.02); HAND.add(cuff); }
// ---- the shop counter: wood top, a glass jar full of sticks ----
const SHOP = new T3.Group(); { const wood = new T3.MeshStandardMaterial({ color: '#A8703C', roughness: .6 }), wood2 = new T3.MeshStandardMaterial({ color: '#0A6E3A', roughness: .7 });
  SHOP.add(box(3.4, .1, 1.1, wood, 0, .75, 0)); SHOP.add(box(3.2, .72, .95, wood2, 0, .35, 0)); for (let i = 0; i < 9; i++) SHOP.add(box(.03, .6, .02, wood, -1.4 + i * .35, .36, .49));
  const glass = new T3.MeshPhysicalMaterial({ color: '#EAF7F2', roughness: .05, transparent: true, opacity: .28, clearcoat: 1, side: T3.DoubleSide, depthWrite: false });
  const jar = new T3.Mesh(new T3.CylinderGeometry(.3, .27, .52, 48, 1, true), glass); jar.position.set(.55, 1.07, .16); jar.renderOrder = 3; SHOP.add(jar); const rim = new T3.Mesh(new T3.TorusGeometry(.3, .016, 10, 48), MM.white); rim.rotation.x = Math.PI / 2; rim.position.set(.55, 1.33, .16); SHOP.add(rim);
  [[STICK2, -.11, .14, .1], [STICK3, .03, -.03, .16], [STICK4, .15, -.17, .08]].forEach(([s, x, r, z]) => { s.position.set(.55 + x, 1.24, .16 + z - .06); s.rotation.z = r; s.userData.paste.visible = false; SHOP.add(s); });
}

// ---- helpers ----
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, sm = (lt, k) => kf(lt, k, easeIO);
const camAt = (lt, a, b, dur, fov) => { const u = easeIO(clamp(lt / dur)); return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], u)), look: a.look.map((v, i) => lerp(v, b.look[i], u)), fov }; };
const S0 = (ctx, fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
function headline(ctx, str, x, y, k, o = {}) { if (k <= 0) return; S0(ctx, () => { ctx.globalAlpha = clamp(k * 1.5); ctx.translate(x, y + (1 - easeOut(clamp(k))) * 24); ctx.rotate(o.rot || 0); text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.cream, shadow: o.shadow ?? 'rgba(10,40,24,.45)', blur: 24, sy: 4 }); }); }
function strike(ctx, x, y, w, k, col = PAL.tang) { if (k <= 0) return; S0(ctx, () => { ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 20 * k; i++) { const u = i / 20; ctx.lineTo(x + w / 2 - u * w, y + 6 * Math.sin(u * 7) + (u - .5) * 14); } ctx.stroke(); }); }
const spot = (ctx, x, y, r0, r1, a) => S0(ctx, () => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, 'rgba(8,24,15,0)'); g.addColorStop(1, `rgba(8,24,15,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
function set() { FRAME.userData.paint(); SOFA.position.set(0, 0, 0); FRAME.position.set(-.62, 2.3, -.72); LAMP.position.set(1.72, 0, -.35); }
const LIGHT = { bg: '#2E8B5F', wall: '#2E8B5F', floor: '#E8C79A', key: .66, hemi: .22, rim: .4, noTone: true };
const SEAT = .66;

// 0 · HOOK. His face fills the screen, looking straight at you. At frame 0 the lids are already half way down: one slow blink. Then again on "אומר".
SHOT(0, { badge: false, captions: false, cues: L => [[L.find('אומר'), 'pop', .5]], draw(ctx, lt, t, L) {
  const om = L.find('אומר'); set(); R3.show(SOFA, MAT);
  const cam = camAt(lt, { pos: [0, 1.5, 3.72], look: [0, 1.36, .2] }, { pos: [0, 1.5, 3.42], look: [0, 1.36, .2] }, 3, 26);
  pose({ t, autoBlink: false, y: SEAT, z: .2, scale: .95, lid: sm(lt, [[-.1, .1], [.6, .97], [.85, .97], [1.45, 0]]), look: [0, 0], brow: sm(lt, [[.3, 0], [.8, .5]]),
    headTilt: sm(lt, [[0, -.05], [.9, .07], [2.2, .1]]), grin: .3, ear: [sm(lt, [[.5, 0], [.65, .16], [.9, 0]]), 0], tail: t * 2, tailAmp: .3 });
  R3.frame(ctx, null, cam, LIGHT);
  S0(ctx, () => { const g = ctx.createLinearGradient(0, 1040, 0, 1700); g.addColorStop(0, 'rgba(8,40,24,0)'); g.addColorStop(.35, 'rgba(8,40,24,.55)'); g.addColorStop(1, 'rgba(8,40,24,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1000, W, 920); });
  headline(ctx, 'נחשו', 540, 1215, 1, { size: 170, col: PAL.sun }); headline(ctx, 'מה הוא אומר לכם?', 540, 1375, 1, { size: 112 });
} });

// 1 · QUIZ. Three guesses, each one acted out: he sags asleep / looks away bored / turns his back on you. The treat is lying right there (first product hint).
SHOT(1, { captions: false, cues: L => [[L.find('עייף'), 'pop', .4], [L.find('משועמם'), 'pop', .4], [L.find('מתעלם') - .1, 'boing', .35]], draw(ctx, lt, t, L) {
  const a = L.find('עייף'), b = L.find('משועמם'), c = L.find('מתעלם'); set(); R3.show(SOFA, MAT, FRAME, STICK); FRAME.position.set(.78, 1.84, -.72); FRAME.scale.setScalar(.8);
  const cam = camAt(lt, { pos: [.05, 1.6, 6.2], look: [.05, 1.12, 0] }, { pos: [.05, 1.58, 5.8], look: [.05, 1.14, 0] }, L.le + .6, 30);
  STICK.position.set(.6, .745, .36); STICK.rotation.set(-Math.PI / 2 + .1, 0, .9); STICK.scale.setScalar(.72); STICK.userData.paste.visible = false;
  const turn = sm(lt, [[c - .3, 0], [c + .4, 1]]), hp = Math.sin(inv(c - .3, c + .4, lt) * Math.PI);
  pose({ t: t + 3, autoBlink: lt > a + 1, y: SEAT + hp * .07, x: -.12, z: .1, scale: .92, yaw: turn * 2.75, squash: sm(lt, [[0, 0], [a, .9], [b - .35, .9], [b, 0]]),
    lid: sm(lt, [[0, .3], [a, .85], [b - .3, .85], [b, .42], [c - .3, .42], [c, .2]]), headNod: sm(lt, [[0, 0], [a, .28], [b - .3, .3], [b, -.04]]), headTilt: sm(lt, [[a - .1, 0], [a + .3, .2], [b - .3, .2], [b, 0]]),
    headYaw: sm(lt, [[b - .15, 0], [b + .25, .6], [c - .3, .6], [c, 0]]), look: sm(lt, [[b - .2, [0, 0]], [b + .1, [.9, .4]], [c - .3, [.9, .4]], [c, [0, 0]]]), brow: sm(lt, [[b, 0], [b + .2, -.6]]), mouthO: 0, grin: 0,
    ear: [sm(lt, [[a, 0], [a + .3, .3], [b, .1]]), sm(lt, [[a, 0], [a + .3, .3], [b, .1]])], tail: t * (1.5 + 2 * turn), tailAmp: .25 + .2 * turn });
  R3.frame(ctx, null, cam, LIGHT);
  const row = (s, x, y, k, off, sz = 104) => { headline(ctx, s, x, y, inv(k - .08, k + .22, lt), { size: sz }); if (off) strike(ctx, x, y + 4, textW(ctx, s, sz) + 40, inv(off, off + .25, lt)); };
  S0(ctx, () => { const g = ctx.createLinearGradient(0, 1230, 0, 1640); g.addColorStop(0, 'rgba(8,40,24,0)'); g.addColorStop(.3, 'rgba(8,40,24,.6)'); g.addColorStop(1, 'rgba(8,40,24,.6)'); ctx.globalAlpha = inv(a - .2, a + .2, lt); ctx.fillStyle = g; ctx.fillRect(0, 1230, W, 690); });
  row('עייף?', 780, 1312, a, b - .12); row('משועמם?', 740, 1430, b, c - .12); row('מתעלם מכם?', 640, 1548, c, 0);
} });

// 2 · THE BUT: one warm lamp stays on. He is facing us again, close, and the lids come down slowly. No grey, no freeze.
SHOT(2, { but: true, dark: true, cues: L => [[L.find('שוב'), 'sparkle', .45]], draw(ctx, lt, t, L) {
  const sh = L.find('שוב'); set(); R3.show(SOFA, MAT, LAMP); LAMP.position.set(1.35, 0, -.5);
  const dim = sm(lt, [[0, .3], [.6, 1]]), cam = camAt(lt, { pos: [-.35, 1.56, 5.1], look: [-.02, 1.44, .1] }, { pos: [-.2, 1.55, 4.35], look: [0, 1.42, .1] }, L.le + .5, 26);
  pose({ t: t + 5, autoBlink: false, y: SEAT, z: .15, scale: .95, yaw: sm(lt, [[0, .5], [.55, 0]]), headYaw: sm(lt, [[0, .15], [.6, -.03]]), lid: sm(lt, [[0, .05], [sh - .15, .05], [sh + .65, 1], [sh + 1.15, 1], [sh + 1.8, .15]]), squeeze: sm(lt, [[sh, 0], [sh + .6, .6], [sh + 2, .3]]),
    headTilt: sm(lt, [[.4, 0], [sh + .4, -.09]]), look: [0, 0], grin: sm(lt, [[sh, 0], [sh + .8, .7]]), ear: [0, 0], tail: t * 1.2, tailAmp: .2 });
  R3.frame(ctx, null, cam, { bg: '#17402D', wall: '#17402D', floor: '#6B5A42', key: lerp(.66, .42, dim), hemi: lerp(.22, .1, dim), rim: lerp(.4, 1.1, dim), noTone: true });
  const [lx, ly] = R3.toScreen(LAMP.position.x, 1.8, -.5); S0(ctx, () => { ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(lx, ly, 20, lx, ly, 760); g.addColorStop(0, 'rgba(255,196,96,.55)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
  const [cx, cy] = R3.toScreen(0, 1.4, .3); spot(ctx, cx, cy, 380, 1180, .72 * dim);
} });

// 3 · THE ANSWER, wide and warm: he blinks to us, a film subtitle gives the "translation". Light opens up.
SHOT(3, { captions: false, cues: L => [[L.find('חיוך') - .05, 'sparkle', .8]], draw(ctx, lt, t, L) {
  const h = L.find('חיוך'); set(); R3.show(SOFA, MAT);
  const cam = camAt(lt, { pos: [.4, 1.5, 4.9], look: [.03, 1.3, .1] }, { pos: [.2, 1.5, 4.6], look: [.02, 1.3, .1] }, L.le + .6, 26);
  pose({ t: t + 8, autoBlink: false, y: SEAT, z: .15, scale: .95, yaw: .08, lid: sm(lt, [[0, .1], [.5, .9], [.95, .9], [1.5, .15], [h - .2, .15], [h + .35, 1]]), squeeze: sm(lt, [[0, .2], [h, .3], [h + .35, 1]]), look: [0, 0],
    grin: sm(lt, [[0, .4], [h, .5], [h + .35, 1.6]]), headTilt: sm(lt, [[0, -.08], [h, -.02], [h + .5, .15]]), headNod: sm(lt, [[h, 0], [h + .4, -.07]]), ear: [sm(lt, [[h, 0], [h + .3, .14]]), sm(lt, [[h, 0], [h + .3, .14]])], tail: t * 2.5, tailAmp: .35 });
  R3.frame(ctx, null, cam, { ...LIGHT, key: lerp(.55, .7, easeOut(inv(0, .5, lt))) });
  const z = L.find('זה'), k0 = easeOut(inv(.05, .35, lt)), k1 = easeOut(inv(z - .05, z + .3, lt));
  S0(ctx, () => { ctx.globalAlpha = k0; const hh = lerp(110, 290, k1), y0 = 1190; rrect(ctx, 130, y0, 820, hh, 30); fill(ctx, 'rgba(8,30,18,.82)');
    text(ctx, 'מצמוץ איטי, תרגום מחתולית:', 540, y0 + 58, 52, { font: FONT.body, weight: 700, fill: PAL.sun }); ctx.globalAlpha = k1; text(ctx, '״טוב לי אתכם״', 540, y0 + 185, 124, { fill: PAL.cream }); });
} });

// 4 · THE TIP: your own eyelids close slowly over the lens on "לאט", open... and he is suddenly much closer, sniffing the finger you offer.
SHOT(4, { capY: 1545, dark: true, cues: L => [[L.find('בחזרה') + .1, 'whoosh', .25], [L.find('יד') + .1, 'mrrp', .8]], draw(ctx, lt, t, L) {
  const la = L.find('לאט'), hd = L.find('ותושיטו'), yd = L.find('יד', 5), cl = sm(lt, [[la - .35, 0], [la + .35, 1], [la + .47, 1], [la + 1.0, 0]]), near = lt > la + .41;
  set(); R3.show(SOFA, MAT, near ? HAND : LAMP); HAND.userData.open.visible = true; HAND.userData.fist.visible = false;
  const cam = near ? camAt(lt - la - .41, { pos: [0, 1.58, 4.5], look: [0, 1.28, .3] }, { pos: [0, 1.57, 4.25], look: [0, 1.27, .3] }, 2.6, 28) : camAt(lt, { pos: [0, 1.6, 6.1], look: [0, 1.4, 0] }, { pos: [0, 1.6, 5.8], look: [0, 1.4, 0] }, la + .5, 28);
  const rise = sm(lt, [[hd - .1, 0], [hd + .5, 1]]), sn = sm(lt, [[hd + .35, 0], [hd + .8, 1]]);
  pose({ t: t + 11, y: SEAT, x: near ? -.08 : 0, z: near ? .34 : .05, scale: .95, lid: near ? sm(lt, [[yd + .3, .05], [yd + .75, .85]]) : sm(lt, [[0, .1], [.6, .1]]), look: near ? sm(lt, [[hd, [0, 0]], [hd + .25, [.35, -.9]]]) : [0, 0], grin: near ? 1 : .3,
    headNod: near ? sn * .2 + .025 * Math.sin(lt * 17) * sn * (1 - inv(yd + .4, yd + .8, lt)) : 0, headTilt: near ? .1 * sn : .06, headYaw: near ? .1 * sn : 0, ear: [-.06 * sn, -.06 * sn], tail: t * 3, tailAmp: .35 });
  const [hx, hy, hz] = [lerp(.5, .12, rise), lerp(.2, 1.27, rise), .98]; HAND.position.set(hx, hy, hz); HAND.rotation.set(-.12, 0, .16); HAND.scale.setScalar(.72);
  R3.frame(ctx, null, cam, LIGHT);
  // the viewer's eyelids: two soft skin-dark curtains with a curved edge
  if (cl > 0) S0(ctx, () => { const y1 = lerp(-160, 745, cl), y2 = lerp(2120, 905, cl), bend = 210 * (1 - cl * .55); ctx.shadowColor = 'rgba(20,8,4,.9)'; ctx.shadowBlur = 70; const lg = ctx.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#6B3322'); lg.addColorStop(.5, '#2A110B'); lg.addColorStop(1, '#5E2C1E'); ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(W + 90, -90); ctx.lineTo(W + 90, y1 + bend * .1); ctx.quadraticCurveTo(540, y1 + bend * (cl > .5 ? 1 : -1) * Math.abs(cl - .5) * 1.2, -90, y1 + bend * .1); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-90, H + 90); ctx.lineTo(W + 90, H + 90); ctx.lineTo(W + 90, y2 + 40 * (1 - cl)); ctx.quadraticCurveTo(540, y2 + 170 * (1 - cl), -90, y2 + 40 * (1 - cl)); ctx.fill(); });
} });

// 5 · THE TREAT (hero): the hand holds the stick, he licks it, eyes melting shut. Long lens, slow orbit.
SHOT(5, { capY: 1545, cues: L => [[L.find('חטיף') - .2, 'whoosh', .35], ...[0, .32, .64, .96, 1.28, 1.6].map(d => [L.find('חטיף') + .25 + d, 'lap', .7])], draw(ctx, lt, t, L) {
  const kh = L.find('חטיף'), yd = L.find('מהיד'); set(); R3.show(SOFA, MAT, HAND, STICK);
  const orb = lerp(.34, .12, easeIO(clamp(lt / (L.le + .5)))), cam = { pos: [Math.sin(orb) * 7, 1.62, .4 + Math.cos(orb) * 7], look: [-.02, 1.27, .4], fov: 17.8 };
  const up = sm(lt, [[kh - .95, 0], [kh - .05, 1]]), lick = lt > kh + .15 ? Math.max(0, Math.sin((lt - kh - .15) * TAU / .32)) : 0, bliss = sm(lt, [[kh + .3, 0], [kh + .8, 1]]);
  pose({ t: t + 14, autoBlink: false, y: SEAT, x: -.12, z: .3, yaw: .16, scale: .95, lid: sm(lt, [[0, .1], [kh - .3, .1], [kh - .1, 0], [kh + .3, .1], [kh + .9, .95]]), squeeze: bliss, look: sm(lt, [[0, [0, 0]], [kh - .3, [.4, -.7]]]), tongue: lick, mouthO: .5 * lick * up, grin: 1,
    headNod: .12 * up + .06 * lick, headTilt: .1 * bliss, headYaw: .14, ear: [-.05, -.05], brow: sm(lt, [[kh - .4, 0], [kh - .1, .8], [kh + .6, .1]]), tail: t * 4, tailAmp: .4 });
  MAT.updateMatrixWorld(true); const m = MAT.userData.head.localToWorld(new T3.Vector3(.0, -.13, .37));
  const bx = lerp(m.x + .2, m.x - .05, up), by = lerp(-.45, m.y - .375, up), bz = m.z + .045;
  STICK.scale.setScalar(.8); STICK.position.set(bx, by, bz); STICK.rotation.set(0, .1, -.12); STICK.userData.paste.visible = true; STICK.userData.paste.scale.setScalar(1.05 - .35 * bliss);
  HAND.userData.open.visible = false; HAND.userData.fist.visible = true; HAND.position.set(bx - .09, by + .12, bz - .015); HAND.rotation.set(0, 0, .06); HAND.scale.setScalar(.72);
  R3.frame(ctx, null, cam, LIGHT);
} });

// 6 · THE STORE: Matata behind the counter next to the jar. Price from the site, street, a pin on Netanya, and one last slow blink that loops into frame 0.
SHOT(6, { captions: false, cues: L => [[L.find('בעשרה'), 'ding', .7], [L.find('קפצו'), 'pop', .4], [L.find('נתניה') - .25, 'whoosh', .4], [L.find('נתניה'), 'impact', .5], [L.find('מטטה'), 'sparkle', .6]], draw(ctx, lt, t, L) {
  const st = L.find('קפצו'), sk = sm(lt, [[st - .1, 0], [st + .55, 1]]), lk = lt > st + .9 && lt < L.find('אקונה') + .1 ? Math.max(0, Math.sin((lt - st - .9) * TAU / .36)) : 0;
  const pr = L.find('בעשרה'), vz = L.find('לוויצמן'), nt = L.find('נתניה'), am = L.find('אקונה'); set(); R3.show(SHOP, MAT);
  const cam = camAt(lt, { pos: [.08, 1.75, 6.9], look: [.08, 1.5, 0] }, { pos: [.08, 1.72, 6.45], look: [.08, 1.5, 0] }, L.le + 2, 28);
  pose({ t: t + 17, autoBlink: lt < am - .6, y: .8, x: -.32, z: .1, scale: .95, yaw: sm(lt, [[0, .35], [pr + .3, .35], [pr + .8, .08]]), tongue: lk, mouthO: .5 * lk, headNod: .1 * sk + .05 * lk, pawUp: sm(lt, [[st - .5, 0], [st - .1, .95], [st + .55, .92]]), pawUpL: sm(lt, [[st, 0], [st + .5, .92]]), headYaw: sm(lt, [[0, .1], [pr, .3], [pr + .7, 0], [st - .5, 0], [st - .15, .45], [st + .5, .05]]), look: sm(lt, [[0, [.5, 0]], [pr + .4, [.5, 0]], [pr + .8, [0, 0]]]),
    lid: sm(lt, [[0, .05], [am - .1, .05], [am + .5, .95]]), squeeze: sm(lt, [[am, .1], [am + .5, .9]]), grin: 1, brow: .3, headTilt: sm(lt, [[vz, 0], [vz + .4, .1], [am, .1], [am + .5, -.08]]), ear: [0, 0], tail: t * 2.4, tailAmp: .35 });
  MAT.updateMatrixWorld(true); const mm = MAT.userData.head.localToWorld(new T3.Vector3(0, -.13, .37)), jp = [.58, 1.24, .26];
  STICK3.position.set(lerp(jp[0], mm.x + .01, sk), lerp(jp[1], mm.y - .235, sk) + .5 * Math.sin(sk * Math.PI), lerp(jp[2], mm.z + .05, sk)); STICK3.rotation.z = lerp(-.03, .03, sk); STICK3.scale.setScalar(lerp(1, .52, sk)); STICK3.children[0].castShadow = false; STICK3.userData.paste.visible = sk > .5;
  R3.frame(ctx, null, cam, { ...LIGHT, floor: '#D9B98C' });
  // the price: a hand-lettered shelf card, pinned to the jar
  const [jx, jy] = R3.toScreen(.55, 1.05, .5), kp = pop(lt, pr - .05, .4);
  if (kp > 0) S0(ctx, () => { ctx.translate(jx, jy); ctx.rotate(-.06); ctx.scale(kp, kp); ctx.shadowColor = 'rgba(10,30,18,.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; rrect(ctx, -128, -84, 256, 168, 14); fill(ctx, PAL.sun); ctx.shadowColor = 'transparent';
    text(ctx, '10 ₪', 0, 24, 92, { fill: PAL.ink }); text(ctx, 'חטיף ליקוק', 0, -48, 40, { font: FONT.body, fill: PAL.ink }); });
  headline(ctx, 'אקונה מטטה', 540, 400, inv(vz - .3, vz, lt), { size: 124 }); headline(ctx, 'ויצמן 24, נתניה', 505, 520, inv(vz, vz + .3, lt), { size: 66, font: FONT.body, col: PAL.sun });
  const dy = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) S0(ctx, () => mapPin(ctx, 812, 540 + dy, .46, PAL.tang));
} });

END({ bridge: 'מצמצו אליו הערב, לאט', lines: ['חטיפים לחתולים', 'משלוח חינם מעל 250 ₪'] });

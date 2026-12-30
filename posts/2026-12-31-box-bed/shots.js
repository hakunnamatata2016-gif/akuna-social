// ============================================================
//  "You bought him a bed? He's in the box."  ·  3D (R3)  ·  store ad told as a story  ·  31.12.2026
//  Every shot has one thought, one camera move and one peak. Built on references/library (150 sources):
//  eyes lead, head 3 frames later, body after; anticipation -> move -> overshoot -> settle; tail and ears drag behind the body;
//  cool pale set against an orange cat; one warm key, cool sky, warm bounce; the cut lands on movement.
// ============================================================
SERIES({ brandFrom: 2.4, badge: 'למה הוא ככה?', look: 'editorial', plate: true, phrases: true });
MEDIA({});
const T3 = R3.T, MM = R3.M, MAT = R3.makeCat(), MAT2 = R3.makeCat();
R3.scene.traverse(o => { if (o.isPointLight) o.intensity = .06; });
MM.wall.envMapIntensity = .8; MM.floor.envMapIntensity = .7; R3.key.shadow.radius = 5;
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, sm = (lt, k) => kf(lt, k, easeIO), F30 = 1 / 30;
const spr = (lt, a, o) => Anim.springStep(lt, a, o);
const camAt = (lt, a, b, dur, fov) => { const u = easeIO(clamp(lt / dur)); return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], u)), look: a.look.map((v, i) => lerp(v, b.look[i], u)), fov }; };
const S0 = (ctx, fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
const ms = (g, m, x = 0, y = 0, z = 0) => { const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const rb = (w, h, d, m, x, y, z, r) => ms(R3.roundBox(w, h, d, r ?? Math.min(w, h, d) * .3, 6), m, x, y, z);
const BG = { ...R3.LIGHT, bg: '#9AD0BE', wall: '#9AD0BE', floor: '#EFE0CB' };

// ---- cardboard: corrugated texture, the shop's own heart printed on the front ----
function cardTex(print) { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'), R = rng(8); g.fillStyle = '#C79A66'; g.fillRect(0, 0, 1024, 640);
  for (let x = 0; x < 1024; x += 8) { g.fillStyle = `rgba(90,55,20,${.03 + R() * .035})`; g.fillRect(x, 0, 3, 640); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,235,205' : '80,48,18'},${R() * .10})`; g.fillRect(R() * 1024, R() * 640, 2 + R() * 9, 1.5); }
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.userData = { print, g, c, done: !print }; return t; }
const CARD_T = cardTex(false), PRINT_T = cardTex(true);
const CARD = new T3.MeshStandardMaterial({ map: CARD_T, roughness: .92 }), PRINT = new T3.MeshStandardMaterial({ map: PRINT_T, roughness: .92 }), EDGE = new T3.MeshStandardMaterial({ color: '#A97C49', roughness: .95 });
function paint() { const u = PRINT_T.userData; if (u.done || !IMG.emblem) return; const e = IMG.emblem, h = 170, w = h * e.width / e.height; u.g.drawImage(e, 800 - w / 2, 385, w, h); text(u.g, 'אקונה מטטה', 390, 475, 116, { fill: '#4A2C12' }); PRINT_T.needsUpdate = true; u.done = true; }
// open box: 4 walls (front wall may carry a round window), floor, 4 hinged flaps. userData.flaps[i].k = opening angle
function makeBox(w, h, d, o = {}) { const g = new T3.Group(), th = .026, mat = o.print ? PRINT : CARD;
  const wall = (ww, hh, m, x, z, ry) => { const b = ms(new T3.BoxGeometry(ww, hh, th), [EDGE, EDGE, EDGE, EDGE, m, CARD], x, hh / 2, z); b.rotation.y = ry; g.add(b); return b; };
  if (o.hole) { const s = new T3.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); const p = new T3.Path(); p.absellipse(0, h * o.hy, o.hole, o.hole * .92, 0, TAU, true); s.holes.push(p);
    const geo = new T3.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 40 }), uv = geo.attributes.uv, ps = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w + .5, ps.getY(i) / h); g.add(ms(geo, [CARD, EDGE], 0, 0, d / 2 - th / 2)); }
  else wall(w, h, mat, 0, d / 2, 0);
  wall(w, h, CARD, 0, -d / 2, Math.PI); wall(d, h, CARD, w / 2, 0, Math.PI / 2); wall(d, h, CARD, -w / 2, 0, -Math.PI / 2); g.add(ms(new T3.BoxGeometry(w, th, d), CARD, 0, th / 2, 0));
  const flaps = []; [[0, d / 2, 0, w], [w / 2, 0, Math.PI / 2, d], [0, -d / 2, Math.PI, w], [-w / 2, 0, -Math.PI / 2, d]].forEach(([x, z, ry, len]) => { const piv = new T3.Group(); piv.position.set(x, h, z); piv.rotation.y = ry; const hg = new T3.Group(); piv.add(hg); const L = Math.min(w, d) * .46; const f = ms(new T3.BoxGeometry(len * .98, L, th * .8), [EDGE, EDGE, EDGE, EDGE, CARD, CARD], 0, L / 2, 0); hg.add(f); g.add(piv); flaps.push(hg); });
  g.userData = { flaps, set: (...k) => flaps.forEach((f, i) => { f.rotation.x = k[i % k.length]; }) }; return g; }
// the "royal" bed and the high-sided bed: plush rings
const plush = (col, sheen) => new T3.MeshPhysicalMaterial({ color: col, roughness: .95, sheen: 1, sheenColor: new T3.Color(sheen), sheenRoughness: .4 });
function makeBed(col, sheen, hi) { const g = new T3.Group(), m = plush(col, sheen), inn = plush('#FFF1DC', '#FFFFFF');
  if (hi) { // a soft bowl with tall sides and a low doorway in front
    const pts = [[.0, .02], [.5, .02], [.6, .06], [.68, .2], [.7, .4], [.68, .54], [.62, .61], [.55, .6], [.5, .52], [.48, .36], [.46, .2], [.3, .15], [0, .14]].map(p => new T3.Vector2(...p)), geo = new T3.LatheGeometry(new T3.SplineCurve(pts).getPoints(60), 72), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), dip = Math.exp(-a * a * 3.2); if (y > .16) p.setY(i, .16 + (y - .16) * (1 - .55 * dip) + .008 * Math.sin(a * 24) * (y > .25)); }
    geo.computeVertexNormals(); m.side = T3.DoubleSide; g.add(ms(geo, m)); const c = R3.sph(.46, inn, 40); c.scale.set(1, .2, 1); c.position.y = .16; g.add(c); return g; }
  const r = ms(new T3.TorusGeometry(.56, .17, 20, 56), m, 0, .17, 0); r.rotation.x = Math.PI / 2; g.add(r);
  const c = R3.sph(.5, inn, 40); c.scale.set(1.05, .22, 1.05); c.position.y = .14; g.add(c); return g; }
const BED = makeBed('#1A9FD9', '#CDEFFF', false), NEST = makeBed('#0A7A45', '#A6EBC4', true); {
  while (BED.children.length) BED.remove(BED.children[0]);   // a proper little bed: wood, mattress, blanket, pillow (reads in half a second)
  const wd = new T3.MeshStandardMaterial({ color: '#8A5A33', roughness: .55 }), sheet = plush('#FFF6E9', '#FFFFFF'), bl = plush('#1A9FD9', '#CDEFFF');
  BED.add(rb(1.5, .14, .92, wd, 0, .32, 0, .04)); BED.add(rb(.1, .92, .98, wd, -.76, .5, 0, .05)); BED.add(rb(.1, .5, .98, wd, .76, .34, 0, .05));
  BED.add(rb(1.42, .2, .86, sheet, 0, .47, 0, .08)); BED.add(rb(.92, .1, .93, bl, .26, .56, .01, .05)); BED.add(rb(.14, .11, .94, sheet, -.17, .575, .01, .05));
  const pil = rb(.36, .18, .62, sheet, -.5, .64, 0, .085); pil.rotation.z = -.25; BED.add(pil); }
const BOX = makeBox(1.02, .62, .86, { print: true }), SMALL = makeBox(.62, .34, .56), HOLE = makeBox(1.15, 1.02, .95, { hole: .36, hy: .55 }), SHIP = makeBox(1.0, .6, .84, { print: true });
const PAWS = [0, 1].map(() => { const p = R3.sph(.085, MM.cream, 24); p.scale.set(1, .72, 1.25); return p; });
const COUNTER = new T3.Group(); COUNTER.add(rb(4, .1, 1.5, new T3.MeshStandardMaterial({ color: '#A8703C', roughness: .6 }), 0, .75, 0)); COUNTER.add(rb(3.9, .74, 1.3, new T3.MeshStandardMaterial({ color: '#0A6E3A', roughness: .7 }), 0, .36, 0));

function headline(ctx, str, x, y, k, o = {}) { if (k <= 0) return; S0(ctx, () => { ctx.globalAlpha = clamp(k * 1.6); ctx.translate(x, y); const s = lerp(.92, 1, easeOut(clamp(k))); ctx.scale(s, s); ctx.rotate(o.rot || 0); text(ctx, str, 0, 0, o.size || 110, { font: o.font || FONT.display, fill: o.col || PAL.forest, shadow: o.shadow, blur: 22, sy: 4 }); }); }
function wobble(lt, a, amp = .35) { const d = lt - a; return d < 0 ? 0 : amp * Math.exp(-d * 4.5) * Math.sin(d * 17); }

// 0 · HOOK. Frame 0: he is already bursting out of the delivery box, flaps flying, looking at you. Behind him, the new bed, empty.
SHOT(0, { captions: false, badge: false, cues: L => [[0, 'impact', .6], [L.find('בקרטון') - .03, 'pop', .8]], draw(ctx, lt, t, L) {
  const b = L.find('בקרטון'); paint(); R3.show(MAT, BOX, BED, ...PAWS);
  const cam = camAt(lt, { pos: [0, 1.32, 5.4], look: [0, 1.06, 0] }, { pos: [0, 1.28, 5.05], look: [0, 1.06, 0] }, 3, 28);
  BED.position.set(.36, .1, -1.3); BED.scale.setScalar(.72); BED.rotation.y = Math.PI - .12; BOX.position.set(-.17, 0, .5); BOX.rotation.set(0, .05, 0);
  const up = spr(lt + .16, 0, { from: -.55, to: .02, freq: 2.1, zeta: .38 }), dk = Anim.popKeys(b - .3, 0, 1, { antic: 1.1, anticF: 6, moveF: 4, over: .3, settleF: 8 }), d = kf(lt, dk) * .05;
  R3.poseCat(MAT, { t, lt, x: -.17, z: .42, yaw: .03, scale: .98, autoBlink: lt > 1.2, lid: sm(lt, [[0, 0], [b - .1, .1], [b + .15, .45]]), look: [0, .1], headTilt: kf(lt, [[0, -.1], [.35, .05], [b - .2, .05], [b + .15, -.13]], easeIO), headNod: sm(lt, [[b - .2, 0], [b, .1], [b + .3, -.03]]), brow: sm(lt, [[0, .7], [b, .5], [b + .2, -.5]]), mouthO: 0, grin: sm(lt, [[0, .8], [b, .4], [b + .3, 1]]),
    ear: [.22 * Math.exp(-lt * 3) * Math.cos(lt * 15), .22 * Math.exp(-lt * 3) * Math.cos(lt * 15 + .7)], tail: t * 2, blob: 0 });
  MAT.position.y = up + d; const sh = .012 * Math.exp(-lt * 5) * Math.sin(lt * 60); BOX.position.x += sh;
  const fo = 1.9 + wobble(lt + .1, 0, .55); BOX.userData.set(fo, fo * 1.06, fo * .9, fo * 1.1);
  PAWS.forEach((p, i) => { const s = i ? 1 : -1, k = spr(lt, .12 + i * .05, { from: .1, to: 0, freq: 3, zeta: .5 }); p.position.set(-.17 + s * .27, .66 + k, .955); p.visible = true; });
  R3.frame(ctx, null, cam, BG);
  headline(ctx, 'קניתם לו מיטה?', 540, 372, 1, { size: 118 }); headline(ctx, 'הוא בקרטון.', 540, 498, inv(b - .06, b + .12, lt), { size: 134, col: PAL.ember });
} });

// 1 · THE GAG. The royal bed under a spotlight. He weighs it (eyes, head), dismisses it, crouches, leaps over it and jams himself into a tiny box.
SHOT(1, { capY: 1500, badge: false, cues: L => [[.1, 'sparkle', .6], [L.find('והוא') + .1, 'whoosh', .5], [L.find('נדחס') + .05, 'impact', .8], [L.find('קופסה'), 'boing', .4]], draw(ctx, lt, t, L) {
  const kr = L.find('כרית'), v = L.find('והוא'), n = L.find('נדחס'), land = n + .05, go = land - .5; paint(); R3.show(MAT, BED, SMALL);
  const cam = camAt(lt, { pos: [-.15, 1.35, 7.1], look: [-.05, .8, 0] }, { pos: [.12, 1.3, 6.5], look: [.05, .8, 0] }, L.le + .4, 28);
  BED.position.set(.12, 0, -.75); BED.scale.setScalar(1); BED.rotation.y = .16; const hit = lt >= land ? Math.sin(clamp((lt - land) / .16) * Math.PI) : 0; SMALL.position.set(.46, 0, .55); SMALL.scale.set(1 + hit * .1, 1 - hit * .16, 1 + hit * .1); const w = wobble(lt, land, .5); SMALL.userData.set(2.05 + w, 2.1 - w, 2.0 + w * .7, 2.1 + w);
  const air = clamp((lt - go) / .5), ax = lerp(-.5, .46, easeIO(air)), ay = Math.sin(Math.pow(air, .85) * Math.PI) * .72, yawF = x => kf(x, [[0, .05], [.55, .05], [.85, .5], [kr, .5], [kr + .3, .2], [v, .2], [go - .1, 1.0], [land, .9], [land + .35, -.12]], easeIO);
  const crouch = sm(lt, [[go - .3, 0], [go - .08, 1], [go + .05, -.7], [land - .06, -.5], [land + .06, 1], [land + .3, .15]]);
  R3.poseCat(MAT, { t: t + 3, lt, yawF, yaw: yawF(lt), x: ax, z: lerp(.6, .5, air), scale: lt > land ? .82 : .86, squash: crouch, stretch: air > 0 && air < 1 ? .5 * Math.sin(air * Math.PI) : 0, air: ay,
    look: sm(lt, [[0, [0, .1]], [.45, [0, .1]], [.55, [.8, -.4]], [kr - .1, [.7, -.5]], [kr + .05, [0, 0]], [v - .05, [0, 0]], [v + .08, [1, -.6]], [land, [1, -.3]], [land + .25, [0, .1]]]), headYaw: sm(lt, [[0, 0], [.55, 0], [.75, .25], [kr, .25], [kr + .2, -.2], [v, -.2], [v + .2, .35], [land, .2], [land + .3, 0]]),
    lid: sm(lt, [[0, .4], [.45, .35], [.6, .1], [kr, .15], [kr + .2, .5], [v, .5], [v + .1, 0], [land, 0], [land + .3, .55]]), brow: sm(lt, [[0, -.6], [.5, -.5], [.65, .2], [kr, 0], [kr + .2, -.7], [v, -.7], [v + .15, .6], [land + .3, .2]]), grin: sm(lt, [[land + .2, 0], [land + .5, 1.2]]), headNod: air > 0 && air < 1 ? -.12 : sm(lt, [[land, .2], [land + .3, 0]]),
    rear: air > 0 && air < 1 ? kf(air, [[0, 0], [.2, .38], [.55, .05], [.85, -.35], [1, 0]]) : 0, pawUp: air > 0 && air < 1 ? .7 * Math.sin(air * Math.PI) : 0, pawUpL: air > 0 && air < 1 ? .6 * Math.sin(air * Math.PI) : 0, tail: t * 2.4, tailAmp: .3, tailUp: sm(lt, [[land + .1, 0], [land + .5, 1]]), blob: lt > land ? 0 : 1 });
  MAT.position.y = ay + (lt > land ? .03 : 0);
  R3.frame(ctx, null, cam, BG);
  // the open question, big, exactly when the first joke has landed (recipe: second 2)
  const hq = inv(.02, .16, lt) * (1 - inv(go - .2, go, lt)); headline(ctx, 'למה הוא ככה?', 540, 430, hq, { size: 150, col: PAL.forest });
  const [sx, sy] = R3.toScreen(-.1, .35, -.5), sp = 1 - inv(v - .2, v + .15, lt); if (sp > 0) S0(ctx, () => { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = sp * .9; const g = ctx.createRadialGradient(sx, sy, 60, sx, sy, 620); g.addColorStop(0, '#FFF3C4'); g.addColorStop(1, 'rgba(20,40,40,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
} });

// 2 · THE BUT: inside the box. Dark cardboard, one shaft of light, his eyes right in front of us. Quiet.
SHOT(2, { but: true, dark: true, cues: L => [[L.find('דווקא'), 'tick', .4]], draw(ctx, lt, t, L) {
  const d = L.find('דווקא'); R3.show(MAT, HOLE); HOLE.position.set(0, 0, 0); HOLE.rotation.y = Math.PI; HOLE.userData.set(-1.45, -1.5);
  const cam = camAt(lt, { pos: [.2, .86, 2.75], look: [0, .74, 0] }, { pos: [.03, .84, 2.45], look: [0, .76, 0] }, L.le + .5, 31);
  R3.poseCat(MAT, { t: t + 5, x: 0, z: -.1, scale: .92, autoBlink: false, lid: sm(lt, [[0, .35], [.3, .05], [d + .1, .05], [d + .5, .7]]), look: sm(lt, [[0, [-.8, .1]], [.25, [-.8, .1]], [.35, [0, 0]]]), headYaw: sm(lt, [[0, -.25], [.35, -.25], [.6, 0]]), headTilt: sm(lt, [[d, 0], [d + .4, .12]]), grin: sm(lt, [[d, 0], [d + .4, .6]]), tail: t, blob: 1 });
  HOLE.children.forEach(c => { c.visible = true; }); HOLE.children[1].visible = false; HOLE.userData.flaps.forEach(f => f.visible = false);     // the wall between us and him is cut away
  R3.frame(ctx, null, cam, { ...BG, bg: '#2A1B10', wall: '#2A1B10', floor: '#6B4A2C', key: .3, keyCol: '#FFC98A', hemi: .07, rim: .5, bounce: .1 });
  HOLE.children[1].visible = true; HOLE.userData.flaps.forEach(f => f.visible = true);
  S0(ctx, () => { ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(180, 0, 700, 1300); g.addColorStop(0, 'rgba(255,208,130,.34)'); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(150, -20); ctx.lineTo(470, -20); ctx.lineTo(900, 1500); ctx.lineTo(260, 1500); ctx.fill(); });
  S0(ctx, () => { const g = ctx.createRadialGradient(540, 860, 330, 540, 900, 1050); g.addColorStop(0, 'rgba(14,8,4,0)'); g.addColorStop(1, 'rgba(14,8,4,.82)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
} });

// 3 · THE REASON: walls on every side (drawn as he hears them), a round window, and one very content face in it.
SHOT(3, { cues: L => [[L.find('קירות'), 'tick', .6], [L.find('מכל'), 'tick', .5], [L.find('צד'), 'tick', .5], [L.find('וחור') + .05, 'pop', .8]], draw(ctx, lt, t, L) {
  const k = L.find('קירות'), h = L.find('וחור'); R3.show(MAT, HOLE); HOLE.position.set(0, 0, 0); HOLE.rotation.y = 0; HOLE.userData.set(-1.5, -1.54); HOLE.children.forEach(c => c.visible = true);
  const cam = camAt(lt, { pos: [1.9, 1.6, 5.9], look: [0, .62, 0] }, { pos: [.35, 1.0, 5.7], look: [0, .66, 0] }, h + .2, 26);
  const pk = spr(lt, h, { from: 0, to: 1, freq: 2.6, zeta: .45 });
  R3.poseCat(MAT, { t: t + 8, x: lerp(.1, 0, pk), z: lerp(-.2, .13, pk), scale: .8, lid: sm(lt, [[0, .9], [h - .1, .9], [h + .15, 0], [h + .9, .1], [h + 1.3, .7]]), look: [0, 0], headTilt: lerp(.4, -.06, pk), headYaw: lerp(.5, 0, pk), brow: sm(lt, [[h, 0], [h + .15, .7], [h + .7, .2]]), grin: sm(lt, [[h + .5, 0], [h + .9, 1]]), ear: [-.12, -.12], tail: t, blob: 0 });
  MAT.position.y = -.16;
  R3.frame(ctx, null, cam, BG);
  const P = [[-.575, 0], [.575, 0], [.575, 1.02], [-.575, 1.02]], fr = P.map(([x, y]) => R3.toScreen(x, y, .475)), bk = P.map(([x, y]) => R3.toScreen(x, y, -.475));
  const seg = (a, b, u) => { if (u <= 0) return; S0(ctx, () => { ctx.strokeStyle = PAL.tang; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - inv(h + .1, h + .5, lt); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); ctx.stroke(); }); };
  const e = L.find('צד'); [[fr[0], fr[3], k], [fr[3], fr[2], k + .1], [fr[2], fr[1], lerp(k, e, .4)], [fr[2], bk[2], lerp(k, e, .6)], [bk[2], bk[3], lerp(k, e, .8)], [bk[3], fr[3], e]].forEach(([a, b, s]) => seg(a, b, easeOut(inv(s, s + .22, lt))));
} });

// 4 · THE PROOF: two cats, one with a box, one without. A day counter runs; he melts at day 2, the other one only at day 9.
SHOT(4, { cues: L => [[L.find('יומיים'), 'ding', .8], ...[0, 1, 2, 3, 4, 5, 6].map(i => [L.find('בלי') + .1 + i * .13, 'tick', .5]), [L.find('תשעה') + .05, 'boing', .4]], draw(ctx, lt, t, L) {
  const y2 = L.find('יומיים'), bl = L.find('בלי'), n9 = L.find('תשעה'); R3.show(MAT, MAT2, SMALL); SMALL.position.set(.45, 0, .3); SMALL.scale.setScalar(1); SMALL.userData.set(2.05, 2.1);
  const cam = camAt(lt, { pos: [0, 1.15, 6.9], look: [0, .52, 0] }, { pos: [0, 1.12, 6.4], look: [0, .54, 0] }, L.le + .4, 26);
  const c1 = sm(lt, [[y2 - .15, 0], [y2 + .4, 1]]), c2 = sm(lt, [[n9, 0], [n9 + .5, 1]]), tr = (1 - c2) * .008 * Math.sin(lt * 70);
  R3.poseCat(MAT, { t: t + 11, x: .45, z: .27, scale: .68, yaw: -.15, lid: lerp(.05, .92, c1), squeeze: c1, look: [lerp(-.6, 0, c1), 0], grin: c1 * 1.3, brow: lerp(.6, .1, c1), ear: [lerp(.3, -.05, c1), lerp(.3, -.05, c1)], headTilt: .1 * c1, squash: .3 * c1, tail: t, blob: 0 }); MAT.position.y = .02;
  const ed = Anim.eyeDarts(lt, { seed: 5, mode: 'think', scale: .08 });
  R3.poseCat(MAT2, { t: t + 2.3, blinkSeed: 4, x: -.45 + tr, z: .27, scale: .68, yaw: .15, lid: lerp(0, .8, c2), eyeK: 1, look: [ed[0] * (1 - c2), ed[1] * (1 - c2)], brow: lerp(1, .1, c2), mouthO: (1 - c2) * .25, grin: c2, ear: [lerp(.55, 0, c2), lerp(.55, 0, c2)], squash: lerp(.55, .2, c2), tail: t * 3, tailAmp: lerp(.1, .3, c2) });
  R3.frame(ctx, null, cam, BG);
  const chip = (x, day, on, lab) => S0(ctx, () => { ctx.translate(x, 520); ctx.shadowColor = 'rgba(20,50,40,.25)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; rrect(ctx, -205, -165, 410, 330, 40); fill(ctx, on ? PAL.forest : PAL.paper); ctx.shadowColor = 'transparent'; text(ctx, lab, 0, -108, 52, { font: FONT.body, fill: on ? PAL.cream : PAL.ink }); text(ctx, String(day), 0, 12, 190, { fill: on ? PAL.sun : PAL.ember, dir: 'ltr' }); text(ctx, day === 1 ? 'יום' : 'ימים', 0, 122, 50, { font: FONT.body, fill: on ? PAL.cream : PAL.ink }); });
  const dA = lt < y2 - .4 ? 0 : lt < y2 ? 1 : 2, dB = Math.min(9, dA + (lt > bl + .1 ? Math.floor(clamp((lt - bl - .1) / Math.max(.3, n9 - bl)) * 7.01) : 0)); const kc = fadeIn(lt, .15, .3);
  if (kc > 0) S0(ctx, () => { ctx.globalAlpha = kc; }); const ck = L.find('בדקו') + .25; headline(ctx, '23 חתולי מקלט', 540, 430, inv(.1, .35, lt) * (1 - inv(ck - .2, ck, lt)), { size: 118 }); if (lt > ck) { chip(790, dA, c1 > .3, 'עם קופסה'); chip(290, lt < bl ? Math.min(dA, 2) : dB, c2 > .3, 'בלי קופסה'); }
  headline(ctx, '23 חתולי מקלט, הולנד, 2019', 540, 1500, inv(ck, ck + .3, lt), { size: 44, font: FONT.body });
} });

// 5 · THE TIP: he guards the box, then the high-sided bed drops in (two soft bounces) and he sinks into it.
SHOT(5, { capY: 1500, cues: L => [[L.find('תזרקו'), 'boing', .35], [L.find('מיטה') - .15, 'whoosh', .5], [L.find('מיטה') + .1, 'impact', .8], [L.find('דפנות') + .1, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const z = L.find('תזרקו'), m = L.find('מיטה'), d = L.find('דפנות'), cut = m - .04, B = lt < cut; paint();
  if (B) { R3.show(MAT, BOX, ...PAWS); BOX.position.set(0, 0, .3); BOX.rotation.set(0, sm(lt, [[z - .2, 0], [z + .1, .16], [z + .5, -.1], [z + .9, 0]]), 0); BOX.userData.set(2.1 + wobble(lt, z, .3), 2.0);
    const cam = camAt(lt, { pos: [.5, 1.3, 5.1], look: [0, .9, 0] }, { pos: [.35, 1.28, 4.75], look: [0, .92, 0] }, cut + .3, 28);
    R3.poseCat(MAT, { t: t + 14, x: 0, z: .22, scale: 1, yaw: BOX.rotation.y, lid: sm(lt, [[0, .1], [z - .1, .1], [z + .1, .5]]), brow: sm(lt, [[z - .1, .2], [z + .1, -.9]]), look: [0, 0], mouthO: 0, grin: 0, headNod: sm(lt, [[z - .15, 0], [z + .08, .16]]), ear: [sm(lt, [[z - .1, 0], [z + .1, .4]]), sm(lt, [[z - .1, 0], [z + .1, .4]])], tail: t, blob: 0 }); MAT.position.y = -.02;
    PAWS.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * .3, .665, .75); });
    R3.frame(ctx, null, cam, BG); return; }
  R3.show(MAT, NEST); const cam = camAt(lt - cut, { pos: [-.7, 1.62, 6.4], look: [0, .55, 0] }, { pos: [-.1, 1.5, 5.9], look: [0, .55, 0] }, L.le - cut + .5, 24);
  const hit = m + .05, fall = inv(hit - .12, hit, lt), b1 = inv(hit, hit + .24, lt), b2 = inv(hit + .24, hit + .4, lt), y = lt < hit ? lerp(1.05, 0, fall) : b1 < 1 ? Math.sin(b1 * Math.PI) * .13 : Math.sin(b2 * Math.PI) * .04, sq = lt >= hit ? Math.sin(clamp((lt - hit) / .14) * Math.PI) : 0;
  NEST.position.set(0, y, 0); NEST.scale.set(1.12 * (1 + sq * .07), 1.12 * (1 - sq * .12), 1.12 * (1 + sq * .07)); const s = sm(lt, [[d - .2, 0], [d + .5, 1]]);
  R3.poseCat(MAT, { t: t + 17, x: 0, z: .05, scale: .9, yaw: sm(lt, [[cut, .35], [d, .35], [d + .5, .05]]), look: sm(lt, [[cut, [0, .4]], [hit, [0, 0]]]), lid: lerp(.05, .95, s), squeeze: s, brow: sm(lt, [[cut, .8], [d, .4], [d + .4, .1]]), grin: s * 1.3, mouthO: sm(lt, [[cut, .6], [hit + .2, .5], [hit + .5, 0]]), squash: s * .5, headTilt: .16 * s, ear: [-.05, -.05], tail: t, blob: 0 });
  MAT.position.y = lerp(.2, .06, s) + y; 
  R3.frame(ctx, null, cam, BG);
} });

// 6 · THE STORE + the punchline: the shop's own box on the counter. On "והקרטון?" his ears go up, and he sinks into it. Only the tail stays out, waving.
SHOT(6, { captions: false, cues: L => [[L.find('בויצמן'), 'pop', .5], [L.find('נתניה'), 'impact', .5], [L.find('והקרטון'), 'mrrp', .9], [L.find('עלינו') + .1, 'boing', .5]], draw(ctx, lt, t, L) {
  const v = L.w ? L.lw(2) : 0, n = L.find('נתניה'), q = L.find('והקרטון'), al = L.find('עלינו'); paint(); R3.show(COUNTER, SHIP, MAT, ...PAWS); SHIP.position.set(0, .8, .15);
  const cam = camAt(lt, { pos: [.25, 1.98, 6.8], look: [0, 1.64, 0] }, { pos: [0, 1.92, 6.35], look: [0, 1.64, 0] }, L.le + 2, 28);
  const dive = kf(lt, Anim.popKeys(al - .1, 0, 1, { antic: .12, anticF: 5, moveF: 6, over: .03, settleF: 6 })), w = wobble(lt, al + .25, .35);
  SHIP.userData.set(lerp(2.05, 1.5, dive) + w, lerp(2.1, 1.62, dive) - w, lerp(2.0, 1.5, dive), lerp(2.1, 1.7, dive) + w);
  R3.poseCat(MAT, { t: t + 20, x: 0, z: .05, scale: .95, lid: sm(lt, [[0, .1], [q - .05, .1], [q + .05, 0], [al - .1, 0], [al, .6]]), brow: sm(lt, [[0, .2], [q, .2], [q + .15, 1]]), look: sm(lt, [[0, [0, 0]], [q - .05, [0, 0]], [q + .05, [0, -1]], [al - .15, [0, -1]], [al - .05, [0, 0]]]), headNod: sm(lt, [[q, 0], [q + .2, .2], [al - .2, .2], [al - .05, -.05]]), headTilt: sm(lt, [[0, .06], [n, -.06]]), grin: 1, ear: [sm(lt, [[q, 0], [q + .1, -.18]]), sm(lt, [[q, 0], [q + .13, -.18]])], tail: t * 4.5, tailAmp: .5, tailUp: 1, blob: 0 });
  MAT.position.y = .82 - dive * .95; MAT.userData.tail.forEach(m => { m.position.y += dive * .95; m.position.x += dive * .12; });
  PAWS.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * .29, 1.45, .59); p.visible = dive < .35; });
  R3.frame(ctx, null, cam, { ...BG, floor: '#E5CDA8' });
  headline(ctx, 'אקונה מטטה', 540, 385, inv(v - .1, v + .15, lt), { size: 140 }); headline(ctx, 'ויצמן 24, נתניה', 540, 505, inv(n - .4, n - .15, lt), { size: 76, font: FONT.body, col: PAL.ember });
  headline(ctx, 'והקרטון? עלינו.', 540, 1622, inv(al - .05, al + .15, lt), { size: 104, col: PAL.cream, shadow: 'rgba(0,30,15,.6)' });
} });

END({ bridge: 'שלחו למי שגר עם חתול כזה', lines: ['מיטות לחתולים ולכלבים', 'משלוח חינם מעל 250 ₪'] });

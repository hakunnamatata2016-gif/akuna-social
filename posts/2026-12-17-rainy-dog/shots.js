// ============================================================
//  "Rain outside... and the dog is going crazy indoors?"  ·  3D (R3)  ·  store ad  ·  product: Beaphar Super Lekker 1 kg, 30 ₪ (site, 17.12)
//  Open loop: hook asks, the middle shows the chaos (a chewed slipper, puppy eyes), the BUT says it isn't the legs,
//  the answer lands late (it's the nose: hide small treats, let him search), he calms down, then the real bag + price + the store.
//  Matata (the store cat) is the host who is fed up, then hides the treats.
// ============================================================
SERIES({ badge: 'יום גשם', look: 'editorial' });
MEDIA({ bag: 'media/bag.jpg' });

const CAT3 = R3.makeCat(), DOG3 = R3.makeDog(), WIN = R3.makeWindow(), SLIP = R3.makeSlipper(), BOWL3 = R3.makeBowl();
let BAG_ = null; const bagM = () => BAG_ || (BAG_ = R3.makeBag(IMG.bag, { crop: [.175, .115, .8, .895] }));
const TR = [0, 1, 2, 3, 4, 5].map(() => R3.makePillow());   // little square treats
const BASE = { pos: [0, 1.2, 7.8], look: [0, .72, 0] };
WIN.position.set(-.95, 2.05, -3.72); WIN.scale.setScalar(.72);
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink }); ctx.restore();
}
function hand(ctx, str, x, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.6);
  ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); text(ctx, str, 0, 0, o.size || 84, { font: FONT.hand, fill: o.col || PAL.ink, weight: 700 }); ctx.restore();
}
function trail(ctx, pts, k, col = PAL.tang) {          // a dotted sniff-trail between screen points, drawn as k goes 0..1
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col;
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const n = Math.floor(L / 34), lim = n * clamp(k);
  for (let j = 0; j < lim; j++) { let s = j * 34, i = 0; while (i < segs.length - 1 && s > segs[i]) { s -= segs[i]; i++; } const u = Math.min(1, s / segs[i]);
    const x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u); ctx.globalAlpha = .85; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function treatsAt(list, open = 0) { list.forEach(([p, x, y, z, s, r]) => { p.position.set(x, y, z); p.scale.setScalar(s); p.rotation.set(0, r, 0); R3.openPillow(p, open); }); }

// 0 · HOOK — moving from frame 0: rain on the window, the dog does zoomies round the rug, Matata ducks. "...going CRAZY indoors?"
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.02, 'whoosh', .6], [.5, 'tick', .5], [L.find('משתגע') - .08, 'whoosh', .7], [L.find('משתגע'), 'impact', .8]], draw(ctx, lt, t, L) {
  const ms = L.find('משתגע');
  const cam = angleCam(pushCam(t, lt, { push: .03, shake: 3 }), lt, [[0, 'wide'], [ms - .05, 'dutch']]); cam.z += .2 * (1 - easeOut(inv(0, .6, lt)));
  WIN.userData.draw(t); R3.show(WIN, DOG3, CAT3);
  // zoomies: he dashes left-right across the rug, skids and turns at each end (side view, face readable)
  const ph = (lt * .75 + .22) % 1, dir = ph < .5 ? 1 : -1, u = ph < .5 ? ph * 2 : (ph - .5) * 2;
  const dx = dir * lerp(-.7, .7, easeIO(u)), turning = u > .85;
  R3.poseDog(DOG3, { x: dx - .1, z: .05, yaw: dir * (turning ? lerp(.85, 0, inv(.85, 1, u)) : .85), hop: Math.abs(Math.sin(lt * 10)) * .4, squash: beat(lt, [ms], .7) + (turning ? .5 : 0), tail: t * 14, tailAmp: .6,
    headTilt: Math.sin(lt * 7) * .12, ear: [Math.sin(lt * 18) * .35, -Math.sin(lt * 18) * .35], eyes: 'wide', look: [0, 0], mouth: 'grin', tongue: 1, scale: 1.0 });
  const duck = Math.max(0, 1 - Math.abs(dx - .7) * 2);       // Matata flinches each time the dog skids past him
  R3.poseCat(CAT3, { x: .72, z: -1.0, yaw: -.5, squash: duck * .8 + beat(lt, [ms], .6), hop: hop(lt, [ms + .05]) * .5, tail: t * 3, tailAmp: .3,
    headTilt: -.15 + duck * .1, ear: [.45, .45], eyes: lt > ms ? 'wide' : 'half', mouth: lt > ms ? 'o' : 'flat', brow: -.5, look: [-.8, 0], scale: .8 });
  R3.frame(ctx, cam, BASE, { bg: '#E6E0D6', key: 1.3, hemi: .7 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'גשם בחוץ...', 540, 372, 96, { fill: PAL.forest });
  const kb = 1 + .08 * hop(lt, [ms]); ctx.save(); ctx.translate(540, 512); ctx.scale(kb, kb); text(ctx, 'והכלב משתגע?', 0, 0, 132, { fill: PAL.tang }); ctx.restore();
} });

// 1 · the evidence: one slipper, chewed. He sits on it and gives you the eyes (low angle on "נלעסה", close on "מסתכל")
SHOT(1, { tr: 'whip', cues: L => [[L.find('נעל'), 'pop', .7], [L.find('נלעסה'), 'impact', .7], [L.find('מסתכל'), 'boing', .6]], draw(ctx, lt, t, L) {
  const nl = L.find('נעל'), ch = L.find('נלעסה'), lk = L.find('מסתכל');
  const cam = angleCam(pushCam(t, lt, { push: .035 }), lt, [[0, 'wide'], [ch - .05, 'low'], [lk - .05, 'close']]);
  WIN.userData.draw(t); R3.show(WIN, DOG3, CAT3, SLIP);
  const drop = easeIn(inv(nl - .3, nl + .05, lt)); SLIP.position.set(.1, lerp(1.4, 0, drop), 1.05); SLIP.rotation.set(0, .7 + (1 - drop) * 3, 0); SLIP.scale.setScalar(1.7);
  { const h = hit(lt, ch, 10); cam.x += h[0]; cam.y += h[1]; }
  R3.poseDog(DOG3, { x: -.25, z: .25, yaw: .15, hop: hop(lt, [nl + .05]) * .3, squash: beat(lt, [ch, lk], .7), tail: t * (lt > lk ? 10 : 4), tailAmp: lt > lk ? .5 : .25,
    headTilt: lt > lk ? .28 + Math.sin(lt * 2) * .04 : 0, ear: lt > lk ? [-.25, .2] : [0, 0], eyes: lt > lk ? 'wide' : 'open', look: [0, -.2], mouth: lt > lk ? 'smile' : 'grin', tongue: lt < lk ? .6 : 0, brow: lt > lk ? .7 : 0, scale: 1.12 });
  R3.poseCat(CAT3, { x: .85, z: -.2, yaw: -.6, squash: beat(lt, [ch], .6), hop: hop(lt, [ch + .05]) * .35, tail: t * 4, tailAmp: .35, pawUp: lt > lk ? .9 : 0,
    headTilt: -.2, eyes: 'half', mouth: 'flat', brow: -.6, ear: [.3, .3], look: [-.9, 0], scale: .8 });
  R3.frame(ctx, cam, BASE, { bg: '#E6E0D6', key: 1.3, hemi: .7 });
  const [sx, sy] = R3.toScreen(.1, .15, 1.05);
  hand(ctx, 'נעל מס׳ 1', sx + 150, sy - 120, inv(ch - .05, ch + .3, lt), { col: PAL.ember, size: 90, rot: -.08 });
} });

// 2 · THE BUT (dark): the dog alone in a spotlight. "What'll tire him today... isn't the LEGS." — the legs get struck out
SHOT(2, { but: true, dark: true, cues: L => [[L.find('יעייף'), 'tick', .6], [L.find('רגליים') - .05, 'impact', .8], [L.find('רגליים') + .25, 'whoosh', .4]], draw(ctx, lt, t, L) {
  const yf = L.find('יעייף'), rg = L.find('רגליים');
  const cam = angleCam(pushCam(t, lt, { push: .04, shake: 1.5 }), lt, [[0, 'wide'], [rg - .05, 'low']]);
  R3.show(DOG3);
  const pace = lt < rg ? Math.sin(lt * 6) : 0;
  R3.poseDog(DOG3, { x: pace * .25, z: .4, yaw: lt < rg ? (pace > 0 ? .9 : -.9) * .5 : 0, hop: hop(lt, [yf]) * .3, squash: beat(lt, [yf, rg], .8), tail: t * 3, tailAmp: .2,
    headTilt: lt > rg ? -.2 : 0, ear: [.15, .15], eyes: lt > rg ? 'wide' : 'half', mouth: lt > rg ? 'o' : 'flat', brow: lt > rg ? .5 : -.3, pawUp: lt > rg ? .5 : 0, scale: 1.25 });
  R3.frame(ctx, cam, BASE, { bg: '#0F2218', floor: '#3A4A3E', key: 2.4, hemi: .15, rim: 2.2 });
  const [lx, ly] = R3.toScreen(0, .14, .55);
  const k = inv(rg - .05, rg + .25, lt);
  if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = PAL.tang; ctx.lineWidth = 18; ctx.lineCap = 'round';
    const r = 120, a1 = easeOut(inv(0, .5, k)), a2 = easeOut(inv(.5, 1, k));
    ctx.beginPath(); ctx.moveTo(lx - r, ly - r * .7); ctx.lineTo(lx - r + 2 * r * a1, ly - r * .7 + 1.4 * r * a1); ctx.stroke();
    if (a2 > 0) { ctx.beginPath(); ctx.moveTo(lx + r, ly - r * .7); ctx.lineTo(lx + r - 2 * r * a2, ly - r * .7 + 1.4 * r * a2); ctx.stroke(); } ctx.restore(); }
} });

// 3 · THE ANSWER: "It's the NOSE." Face angle on the nose, then Matata tucks treats around the room and a sniff-trail draws from spot to spot
SHOT(3, { tr: 'cut', cues: L => [[L.find('אף') - .02, 'impact', .9], [L.find('מחביאים'), 'pop', .6], [L.find('קטנים'), 'pop', .6], [L.find('בבית'), 'pop', .6], [L.find('לחפש'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const af = L.find('אף'), hd = L.find('מחביאים'), sm = L.find('קטנים'), bb = L.find('בבית'), ch = L.find('לחפש');
  const cam = angleCam(pushCam(t, lt, { push: .03 }), lt, [[0, 'face'], [hd - .1, 'wide'], [ch - .05, 'dutch']]);
  const spots = [[-.95, .02, 1.15], [.75, .02, 1.25], [-.1, .02, 1.55]];
  R3.show(DOG3, CAT3, BOWL3, ...TR.slice(0, 3)); BOWL3.position.set(1.15, 0, -.2);
  const appear = [hd, sm, bb].map(a => backOut(inv(a, a + .25, lt)));
  treatsAt(TR.slice(0, 3).map((p, i) => [p, spots[i][0], spots[i][1], spots[i][2], 1.5 * appear[i] + .001, i * 1.4]));
  const searching = lt > ch - .2, sp = inv(ch - .2, ch + 1.6, lt);
  const tx = searching ? lerp(-.2, -.75, easeIO(sp)) : -.2, tz = searching ? lerp(.0, .55, easeIO(sp)) : 0;
  const sniff = Math.sin(lt * 34) * .03;
  R3.poseDog(DOG3, { x: tx, z: tz, yaw: searching ? -.9 : 0, headDrop: searching ? .5 : (lt < hd ? .1 : 0), headNod: (lt < hd ? .1 : 0) + sniff, squash: beat(lt, [af, ch], .7),
    hop: hop(lt, [af + .05]) * .3, tail: t * 9, tailAmp: .5, ear: [-.2, -.2], eyes: lt < hd ? 'wide' : 'open', look: searching ? [-.6, -.6] : [0, 0], mouth: 'smile', scale: 1.12 });
  const ci = lt < sm ? 0 : lt < bb ? 1 : 2;                    // Matata trots to each spot as the treats appear
  const back = easeIO(inv(bb + .35, bb + .9, lt)); const cx = lerp(lerp(.55, spots[ci][0] * .7 + .25, easeOut(inv([hd, sm, bb][ci] - .3, [hd, sm, bb][ci], lt))), .95, back);
  R3.poseCat(CAT3, { x: lt < hd ? .9 : cx, z: lt < hd ? -.3 : lerp(.5, -.2, back), yaw: -.3, pawUp: [hd, sm, bb].some(a => lt > a - .05 && lt < a + .3) ? 1 : 0, hop: hop(lt, [hd - .25, sm - .25, bb - .25]) * .4,
    squash: beat(lt, [hd, sm, bb], .5), tail: t * 6, tailAmp: .45, eyes: lt > hd ? 'happy' : 'open', mouth: 'smug', brow: .2, ear: [-.1, -.1], look: [-.4, -.2], scale: .8 });
  R3.frame(ctx, cam, BASE);
  const kA = inv(af - .1, af + .2, lt) * (1 - inv(hd - .2, hd, lt));
  if (kA > 0) { const [nx, ny] = R3.toScreen(DOG3.position.x, 1.0, DOG3.position.z + .5); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(kA * 1.5);
    ctx.strokeStyle = PAL.sun; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(nx, ny, 90 + 14 * Math.sin(lt * 9), 0, TAU * easeOut(clamp(kA * 1.4))); ctx.stroke(); ctx.restore(); }
  if (lt > ch - .1) { const S = spots.map(p => R3.toScreen(p[0], .08, p[2])); const [dx, dy] = R3.toScreen(tx, .5, tz + .3); trail(ctx, [[dx, dy], S[0], S[2], S[1]], inv(ch - .1, ch + 1.4, lt)); }
  hand(ctx, 'חפש!', 760, 420, inv(ch - .05, ch + .3, lt), { col: PAL.tang, size: 120, rot: .06 });
} });

// 4 · CALM: a few minutes of sniffing... he flops down, eyes closed, tail slow; Matata curls beside him; the rain eases
SHOT(4, { tr: 'whip', cues: L => [[L.find('רחרוח'), 'tick', .6], [L.find('רגוע') - .05, 'sparkle', .8]], draw(ctx, lt, t, L) {
  const rr = L.find('רחרוח'), cm = L.find('רגוע');
  const cam = angleCam(pushCam(t, lt, { push: .04 }), lt, [[0, 'wide'], [rr, 'low'], [cm - .05, 'close']]);
  WIN.userData.draw(t * .5, .35); R3.show(WIN, DOG3, CAT3);
  const lie = easeIO(inv(cm - .4, cm + .2, lt));
  R3.poseDog(DOG3, { x: -.15, z: .35, yaw: .25, headDrop: lie * .45 + (lt < cm - .4 ? .4 + Math.sin(lt * 30) * .02 : 0), squash: lie * 1.3 + beat(lt, [rr], .5), hop: hop(lt, [rr]) * .25,
    tail: t * (lt > cm ? 1.5 : 7), tailAmp: lt > cm ? .15 : .4, eyes: lt > cm ? 'happy' : 'open', mouth: lt > cm ? 'smile' : 'smile', brow: lt > cm ? .2 : 0, ear: lt > cm ? [-.3, -.3] : [0, 0], look: [0, -.5], scale: 1.12 });
  R3.poseCat(CAT3, { x: .8, z: .1, yaw: -.4, squash: lie * 1.0 + beat(lt, [cm], .4), tail: t * 2, tailAmp: .2, headTilt: .15 * lie, eyes: lt > cm ? 'closed' : 'half', mouth: 'smile', ear: [0, 0], scale: .8 });
  R3.frame(ctx, cam, BASE, { bg: '#EFE6DA', key: 1.4 });
  headline(ctx, 'כמה דקות של רחרוח', 400, inv(rr - .15, rr + .25, lt), { size: 88, col: PAL.forest });
  const [hx, hy] = R3.toScreen(-.15, 1.0, .35); const kz = inv(cm, cm + .4, lt);
  if (kz > 0) for (let i = 0; i < 3; i++) hand(ctx, 'z', hx + 120 + i * 50, hy - 60 - i * 60 - (lt * 20 % 20), kz - i * .2, { size: 70 + i * 14, col: PAL.sky, rot: .1 });
} });

// 5 · THE PRODUCT: the real Super Lekker bag (front = the store's catalog photo) turns to camera, treats spill, the dog wags; 30 ₪ sticker
SHOT(5, { tr: 'whip', cues: L => [[L.find('סופר') - .12, 'whoosh', .6], [L.find('סופר'), 'impact', .9], [L.find('קילו'), 'pop', .8], [L.find('30'), 'impact', .9], [L.find('שקל'), 'ding', .7]], draw(ctx, lt, t, L) {
  const sl = L.find('סופר'), kl = L.find('קילו'), pr = L.find('30');
  const cam = angleCam(pushCam(t, lt, { push: .025 }), lt, [[0, 'wide'], [kl - .05, 'dutch'], [pr - .05, 'wide']]);
  const B = bagM(), land = inv(sl - .3, sl + .05, lt);
  B.position.set(.28, lerp(2.4, 0, easeIn(land)), .55); B.rotation.set(0, lerp(-1.2, -.12, easeOut(inv(sl - .1, sl + .6, lt))) + Math.sin(lt * 1.3) * .04, 0);
  B.scale.setScalar(1.45 * (1 + .05 * beat(lt, [sl, kl], 1)));
  { const h = hit(lt, sl + .02, 12); cam.x += h[0]; cam.y += h[1]; }
  const sp = easeOut(inv(kl - .1, kl + .5, lt));
  treatsAt(TR.map((p, i) => [p, lerp(.3, -.55 + i * .22, sp), .03, lerp(.8, 1.3 + (i % 2) * .25, sp), 1.1 * sp + .001, i * 1.1]));
  R3.show(B, DOG3, ...TR);
  R3.poseDog(DOG3, { x: -.62, z: .25, yaw: .55, hop: hop(lt, [sl + .1, pr + .05]) * .55, squash: beat(lt, [sl, kl, pr], .6), tail: t * 14, tailAmp: .6, headTilt: .12 * Math.sin(lt * 4),
    ear: [-.2, -.2], eyes: lt > pr ? 'happy' : 'wide', mouth: 'grin', tongue: lt > kl ? 1 : 0, look: [.8, -.2], brow: .3, scale: 1.05 });
  R3.frame(ctx, cam, BASE);
  headline(ctx, 'סופר לקר · 1 ק״ג', 360, inv(sl - .2, sl + .15, lt), { size: 96 });
  const kd = inv(pr - .05, pr + .3, lt);
  if (kd > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 500); const sc = .6 + .4 * backOut(clamp(kd)); ctx.scale(sc, sc); ctx.rotate(-.04); ctx.globalAlpha = clamp(kd * 2);
    rrect(ctx, -170, -78, 340, 156, 78); fill(ctx, PAL.sun); text(ctx, '30 ₪', 0, 6, 120, { font: FONT.display, fill: PAL.ink, dir: 'ltr' }); ctx.restore(); }
} });

// 6 · THE STORE: name, address, a pin drops on Netanya; the dog and Matata side by side with the bag
SHOT(6, { tr: 'cut', cues: L => [[L.find('מחכים'), 'whoosh', .6], [L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const kp = L.find('מחכים'), at = L.find('מטטה'), st = L.find('ויצמן'), nt = L.find('נתניה');
  const cam = angleCam(pushCam(t, lt, { push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  const B = bagM(); B.position.set(0, 0, -.2); B.rotation.set(0, -.08, 0); B.scale.setScalar(1.2);
  R3.show(B, DOG3, CAT3);
  R3.poseDog(DOG3, { x: -.75, z: .35, yaw: .35, hop: hop(lt, [kp + .05, nt + .05]) * .5, squash: beat(lt, [at, nt], .6), tail: t * 12, tailAmp: .55, headTilt: Math.sin(lt * 3) * .1,
    eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', tongue: .8, ear: [-.15, -.15], scale: 1.05 });
  R3.poseCat(CAT3, { x: .72, z: .35, yaw: -.35, hop: hop(lt, [at + .05, nt + .1]) * .55, squash: beat(lt, [at, nt], .6), tail: t * 6, tailAmp: .5,
    pawUp: lt > at && lt < nt ? .9 : .2, headTilt: Math.sin(lt * 3) * .1, eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', ear: [-.1, -.1], scale: .85 });
  R3.frame(ctx, cam, { pos: [0, 1.15, 7.8], look: [0, .62, 0] });
  const kl = pop(lt, at - .3, .5);
  if (kl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 400); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 128, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 520, 530, 64, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 820, 545 + dropY, .5, PAL.tang); ctx.restore(); }
} });

END({ bridge: 'שלחו למי שיש לו כלב כזה', lines: ['חטיפים ומזון לכלבים', 'משלוח חינם מעל 250 ₪'] });

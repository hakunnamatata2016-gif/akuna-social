// ============================================================
//  Store ad: Blue Panther tuna & taurine sticks  (concept: פרסומת לחנות · format: teardown · hook: direct-claim)
//  One shot per script line. lt = seconds inside the shot, L.find('word') = when the narrator says it.
//  Faces and props stay in x 100-980, y 220-1240; captions own y 1250-1420.
// ============================================================
SERIES({ badge: 'מהמדף שלנו' });
MEDIA({ treat: 'media/treat.jpg' });   // the real product photo, from the store's site CDN

// a generic sugary biscuit (the "regular treat" the cat ignores): pink icing + white sprinkles
function sweetTreat(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 0, 46, 90, .22);
  rrect(ctx, -90, -40, 180, 80, 36); fill(ctx, '#D9A066');
  rrect(ctx, -80, -44, 160, 60, 30); fill(ctx, PAL.rose);
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); ctx.save(); ctx.translate(-62 + R() * 124, -34 + R() * 38); ctx.rotate(R() * 3); rrect(ctx, -9, -3, 18, 6, 3); fill(ctx, i % 3 ? '#fff' : PAL.sun); ctx.restore(); }
  ctx.restore();
}
function eyeIcon(ctx, x, y, s) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(22,38,28,.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(0, -80, 90, 0); ctx.quadraticCurveTo(0, 80, -90, 0); fill(ctx, '#fff'); ctx.shadowColor = 'transparent';
  circle(ctx, 0, 0, 36); fill(ctx, PAL.leaf); circle(ctx, 0, 0, 16); fill(ctx, PAL.ink); circle(ctx, 10, -10, 7); fill(ctx, '#fff');
  ctx.restore();
}

// 0 · HOOK — frame 0 says it with the sound off: a sweet treat, a cat with his nose in the air
SHOT(0, { captions: false, tr: 'whip', draw(ctx, lt, t, L) {
  const no = L.find('לא'), pk = L.find('בררן');
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03 }), lt, [[0, 'wide'], [pk - .05, 'close']]);
  room(ctx, cam, t, { window: false, frame: [240, 560] });
  applyCam(ctx, cam, 1);
  bowl(ctx, 760, 1210, 1.05, PAL.rose);
  sweetTreat(ctx, 760, 1110, .8, -.08 + .02 * Math.sin(t * 3));
  const turn = lt > no;
  drawCat(ctx, { x: 320, y: 1240, s: 470, tail: t * 2.4, squash: beat(lt, [no, pk], .6), headTilt: turn ? -.16 : -.04,
    earL: Math.sin(lt * 9) > .93 ? .4 : 0,
    face: { eyes: turn ? 'half' : 'open', look: turn ? [-.8, -.5] : [.7, .1], mouth: turn ? 'smug' : 'flat', brow: turn ? .5 : 0, blink: (lt > 1.5 && lt < 1.64) ? 1 : 0 } });
  // hook text, on screen from frame 0
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'החתול שלכם', 540, 410, 122, { fill: PAL.cream, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' });
  const kb = 1 + .08 * hop(lt, [pk]);
  ctx.save(); ctx.translate(540, 545); ctx.scale(kb, kb); text(ctx, 'לא בררן.', 0, 0, 132, { fill: PAL.sun, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' }); ctx.restore();
} });

// 1 · the premise: a regular treat slides in, a sniff, and he walks off
SHOT(1, { tag: 'מתוק: ?', cues: L => [[L.find('מריח'), 'tick'], [L.find('חטיף'), 'pop'], [L.find('הולך'), 'whoosh', .6]], draw(ctx, lt, t, L) {
  const sn = L.find('מריח'), tr = L.find('חטיף'), leave = L.find('הולך');
  const cam = angleCam(pushCam(t, lt, { x: 540, y: 900, z: 1.05, push: .04 }), lt, [[0, 'wide'], [sn - .1, 'close'], [leave - .05, 'wide']]);
  fieldBG(ctx, cam, PAL.sky, { emblemCol: 'rgba(255,255,255,.08)' });
  applyCam(ctx, cam, 1);
  table(ctx, 540, 1150, 900, { legH: 300 });
  const sx = kf(lt, [[0, -300], [tr + .1, 640, backOut]]);
  sweetTreat(ctx, sx, 1100, 1, -.05);
  tag(ctx, 'חטיף רגיל', 640, 900, pop(lt, tr), { size: 50 });
  if (lt < leave) {
    const sniff = Math.sin(lt * 22) * (lt > sn ? 3 : 0);
    drawCat(ctx, { x: 300, y: 1150, s: 720, shadow: false, tail: t * 2.2, bob: hop(lt, [.1]) * 20, headTilt: kf(lt, [[0, 0], [sn, .14]]) + sniff * .004,
      face: { eyes: lt > sn ? 'half' : 'open', look: [.9, .5], mouth: lt > sn ? 'o' : 'flat' } });
    if (lt > sn) for (let k = 0; k < 3; k++) { const p = ((lt * 1.4) + k / 3) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.moveTo(560 - p * 120, 1060 - p * 140 - k * 20); ctx.quadraticCurveTo(520 - p * 120, 1040 - p * 140, 500 - p * 140, 1060 - p * 160); stroke(ctx, '#fff', 8); ctx.globalAlpha = 1; }
  } else {
    const w = lt - leave;
    drawCatSide(ctx, { x: 330 - w * 520, y: 1150, s: 600, walking: true, walk: w * 11, flip: true, shadow: false, face: { eyes: 'half', mouth: 'flat', look: [.8, 0] } });
    puff(ctx, 430 - w * 300, 1130, 50, clamp(1 - w * 2), '#fff', 8);
  }
} });

// 2 · "But…" twist — the reason: he can't taste sweet, he wants meat
SHOT(2, { but: true, tag: 'מתוק: 0', cues: L => [[L.find('מתוק'), 'impact', .8], [L.find('מתוק') + .3, 'tick'], [L.find('בשר'), 'pop']], draw(ctx, lt, t, L) {
  const sw = L.find('מתוק'), m = L.find('בשר');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.04, push: .02, shake: 2 }), lt, [[0, 'dutch'], [m - .05, 'wide']]);
  fieldBG(ctx, cam, PAL.paper, { emblemCol: 'rgba(232,100,30,.08)' });
  applyCam(ctx, cam, 1);
  const kw = pop(lt, sw - .15, .4);
  if (kw > 0) { ctx.save(); ctx.translate(540, 500); ctx.scale(kw, kw); text(ctx, 'מתוק', 0, 0, 230, { font: FONT.poster, fill: PAL.rose }); ctx.restore(); }
  const ks = easeOut(inv(sw + .25, sw + .55, lt)); if (ks > 0) { line(ctx, 330, 420, lerp(330, 750, ks), lerp(420, 580, ks), 26, PAL.tang); line(ctx, 750, 420, lerp(750, 330, ks), lerp(420, 580, ks), 26, PAL.tang); }
  const kc = pop(lt, sw - .05); if (kc > 0) sweetTreat(ctx, 230, 820, .9 * kc, .2);
  const km = pop(lt, m - .1); if (km > 0) { ctx.save(); ctx.translate(850, 800); ctx.scale(km, km); steak(ctx, 0, 0, 1.0, -.15); ctx.restore(); tag(ctx, 'בשר', 850, 660, km, { size: 48 }); }
  drawCat(ctx, { x: 470, y: 1240, s: 450, tail: t * 1.6, squash: beat(lt, [sw, m], .6), bob: hop(lt, [m + .05]) * 30,
    headTilt: lt > m ? .1 : -.06, pawUp: kf(lt, [[m - .1, 0], [m + .25, .8, backOut]]), pawPoint: .4,
    face: { eyes: lt > m ? 'happy' : 'open', look: lt > m ? [.8, -.3] : [-.7, -.3], mouth: lt > m ? 'grin' : 'flat', brow: lt < m ? .6 : 0 } });
} });

// 3 · the product lands on its name (real photo from the store)
SHOT(3, { tag: 'בשר: 10/10', cues: L => [[L.find('בלו') - .1, 'whoosh', .6], [L.find('בלו'), 'impact', .8], [L.find('טונה'), 'pop'], [L.find('טאורין'), 'ding']], draw(ctx, lt, t, L) {
  const bp = L.find('בלו'), tu = L.find('טונה'), ta = L.find('טאורין');
  const cam = angleCam(pushCam(t, lt, { y: 920, z: 1, push: .04 }), lt, [[0, 'wide'], [bp - .05, 'dutch'], [ta - .05, 'wide']]);
  fieldBG(ctx, cam, PAL.tang, { emblemCol: 'rgba(150,50,0,.12)', super: { x: 880, y: 1350, rot: .4 } });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, bp - .12, .55);
  if (kp > 0) { burst(ctx, 600, 800, 380 * kp, 16, 'rgba(255,200,61,.35)', 4); productDisc(ctx, IMG.treat, 600, 800, 600, { k: kp, col: PAL.paper, rot: .03 * Math.sin(t * 2), fit: .96 }); }
  tag(ctx, 'טונה', 250, 470, pop(lt, tu - .05), { size: 54, dot: PAL.sky, rot: -.08 });
  tag(ctx, '+ טאורין', 850, 1040, pop(lt, ta - .05), { size: 54, bg: PAL.sun, rot: .06 });
  drawCat(ctx, { x: 190, y: 1250, s: 320, tail: t * 5, tailAmp: .5, bob: hop(lt, [bp + .05, ta]) * 40, squash: beat(lt, [bp + .45, tu + .4], .6),
    pawUp: lt > bp ? .7 : 0, face: { eyes: lt > bp ? 'wide' : 'open', mouth: lt > bp ? (lt > tu ? 'grin' : 'o') : 'smile', blush: lt > tu, look: [.9, -.6] } });
} });

// 4 · teardown of the pack: 4 sticks, no sugar, no grain, real meat
SHOT(4, { tag: 'בשר: 10/10', cues: L => [[L.ls + .05, 'impact', .7], [L.find('סוכר'), 'tick'], [L.find('דגנים'), 'tick'], [L.find('אמיתי'), 'ding']], draw(ctx, lt, t, L) {
  const n = L.ls + .02, su = L.find('סוכר'), gr = L.find('דגנים'), me = L.find('אמיתי');
  const sh = hit(lt, n + .1, 18);
  const cam = angleCam(pushCam(t, lt, { y: 900, z: 1.02, push: .04 }), lt, [[0, 'wide'], [n + .05, 'dutch'], [me - .05, 'wide']]); cam.x += sh[0]; cam.y += sh[1];
  fieldBG(ctx, cam, PAL.forest, { emblemCol: 'rgba(255,255,255,.06)', super: { x: 260, y: 1300, rot: -.3 } });
  applyCam(ctx, cam, 1);
  productDisc(ctx, IMG.treat, 300, 600, 420, { k: pop(lt, 0, .4), col: PAL.paper, rot: -.05 + .02 * Math.sin(t * 2) });
  bigNumber(ctx, 4, 760, 560, lt, n, { size: 300 });
  tag(ctx, 'סטיקים', 760, 740, pop(lt, n + .2), { size: 50, bg: PAL.sun });
  const rows = [['בלי סוכר', su], ['בלי דגנים', gr], ['בשר אמיתי', me]];
  rows.forEach(([s, a], i) => tag(ctx, s, 640, 830 + i * 125, pop(lt, a - .05), { size: 52, dot: i === 2 ? PAL.leaf : PAL.tang, bg: i === 2 ? PAL.sun : PAL.paper, rot: (i - 1) * .03 }));
  drawCat(ctx, { x: 230, y: 1250, s: 330, tail: t * 4, tailAmp: .45, squash: beat(lt, [su, gr, me], .55), bob: hop(lt, [me + .05]) * 34,
    headTilt: Math.sin(lt * 2.5) * .08, face: { eyes: lt > me ? 'happy' : 'open', mouth: lt > me ? 'grin' : 'smile', look: [.9, -.2], blush: lt > me } });
} });

// 5 · the useful tip: cats must get taurine from food — heart and eyes
SHOT(5, { tag: 'טאורין: ✓', cues: L => [[L.find('טאורין'), 'impact', .7], [L.find('הלב'), 'pop'], [L.find('והעיניים'), 'pop'], [L.find('והעיניים') + .25, 'sparkle', .6]], draw(ctx, lt, t, L) {
  const ta = L.find('טאורין'), he = L.find('הלב'), ey = L.find('והעיניים'), fo = L.find('מהאוכל');
  const cam = angleCam(pushCam(t, lt, { y: 920, z: 1, push: .03 }), lt, [[0, 'wide'], [ta - .05, 'dutch'], [ey - .05, 'wide']]);
  fieldBG(ctx, cam, PAL.sun, { emblemCol: 'rgba(150,90,0,.10)', super: { x: 880, y: 1300, rot: .4 } });
  applyCam(ctx, cam, 1);
  const kh = pop(lt, .05); if (kh > 0) { ctx.save(); ctx.translate(540, 500); ctx.scale(kh, kh); ctx.rotate(-.03); text(ctx, 'הטיפ שלנו', 0, 0, 120, { fill: PAL.forest, font: FONT.display }); ctx.restore(); }
  const kt = pop(lt, ta - .1, .5); if (kt > 0) tag(ctx, 'טאורין', 540, 655, kt, { size: 70, bg: PAL.forest, col: PAL.cream, dot: PAL.sun });
  const kf_ = pop(lt, fo - .05); if (kf_ > 0) { bowl(ctx, 800, 1160, .9 * kf_, PAL.ember); }
  const kl = pop(lt, he - .1); if (kl > 0) { const pl = 1 + .06 * Math.sin(lt * 9); heart(ctx, 210, 800, 150 * kl * pl, PAL.tang); }
  eyeIcon(ctx, 870, 800, pop(lt, ey - .1));
  drawCat(ctx, { x: 500, y: 1250, s: 360, tail: t * 3, tailAmp: .45, squash: beat(lt, [ta, he], .6), bob: hop(lt, [ey + .05]) * 34,
    headTilt: lt > he ? Math.sin(lt * 3) * .1 : 0, pawUp: lt > ta && lt < he ? .7 : 0, pawPoint: .3,
    face: { eyes: lt > ey ? 'wide' : (lt > ta ? 'open' : 'half'), mouth: lt > ey ? 'grin' : (lt > ta ? 'o' : 'smile'), look: lt > he ? [.6, -.6] : [0, -.5], brow: lt > ta && lt < he ? .5 : 0 } });
} });

// 6 · the invitation: store name, street, pin drops on Netanya, the cat runs there
SHOT(6, { tr: 'cut', cues: L => [[L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const at = L.find('מטטה'), nt = L.find('נתניה'), st = L.find('ויצמן');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'low']]);
  fieldBG(ctx, cam, PAL.leaf, { emblemCol: 'rgba(255,255,255,.07)', super: { x: 260, y: 520, rot: -.2 } });
  applyCam(ctx, cam, 1);
  const kl = pop(lt, at - .25, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(kl, kl); ctx.rotate(-.02); text(ctx, 'אקונה מטטה', 0, 0, 112, { fill: PAL.cream, sw: 18, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' }); ctx.restore(); }
  const ka = pop(lt, st - .1); if (ka > 0) tag(ctx, 'ויצמן 24', 560, 860, ka, { size: 56, bg: PAL.paper });
  const drop = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) mapPin(ctx, 780, 1150 + drop, 1.1, PAL.tang);
  const kn = pop(lt, nt + .05); if (kn > 0) tag(ctx, 'נתניה', 780, 1205, kn, { size: 56, bg: PAL.sun });
  const run = easeOut(inv(0, nt, lt));
  drawCatSide(ctx, { x: lerp(-120, 330, run), y: 1240 - hop(lt, [nt + .05]) * 70, s: 300, walking: run < 1, walk: lt * 14, face: { eyes: 'happy', mouth: 'grin', look: [.8, 0] } });
} });

END({ bridge: 'בשר במקום סוכר. הוא יבין.', lines: ['בלו פנתר · טונה וטאורין', 'חטיפים ומזון לחתולים בנתניה'] });

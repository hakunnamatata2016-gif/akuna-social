// ============================================================
//  "Why doesn't a cat care about cake?"  (concept: הידעתם? · 20-30 s · hook: question · ends in the store)
//  One shot per script line. lt = seconds inside the shot, L.find('word') = when the narrator says it.
//  Every action lands on a word. Faces and props stay in x 100-980, y 220-1240; captions own y 1250-1420.
//  Life in every shot: angleCam() snaps the camera on a word, beat()/hop() make the cat react, key words punch-zoom by themselves.
// ============================================================
SERIES({ badge: 'הידעתם?' });
MEDIA({ treat: 'media/treat.jpg' });   // the real product, from the store's site
// 0 · HOOK — frame 0 is the whole premise with the sound off: a cake, a cat that couldn't care less
SHOT(0, { captions: false, tag: 'מתוק: ?', tr: 'whip', draw(ctx, lt, t, L) {
  const cam = pushCam(t, lt, { y: 1000, z: 1.02, push: .03 });
  room(ctx, cam, t, { window: true, wx: 790, wy: 560, frame: [240, 560] });
  applyCam(ctx, cam, 1);
  table(ctx, 700, 1040, 560);
  cake(ctx, 760, 1040, 1.1, t, {});
  for (let k = 0; k < 3; k++) sparkle(ctx, 620 + k * 120, 720 - (k % 2) * 60, 26 + 10 * Math.sin(t * 4 + k), .9);
  drawCat(ctx, { x: 280, y: 1240, s: 470, tail: t * 2, squash: beat(lt, [L.find('עוגה')], .5), earL: Math.sin(lt * 9) > .93 ? .4 : 0, face: { eyes: 'half', look: [.7, .1], mouth: 'flat', blink: (lt > 1.6 && lt < 1.74) ? 1 : 0 }, headTilt: -.05 });
  // hook text, readable at frame 0
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'למה חתול', 540, 410, 116, { fill: PAL.cream, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' });
  text(ctx, 'לא מתרגש מעוגה?', 540, 535, 116, { fill: PAL.sun, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' });
} });

// 1 · the premise, unmistakable: slice under the nose, a sniff, and he walks off
SHOT(1, { tag: 'מתוק: ?', cues: L => [[L.lw(1), 'pop'], [L.find('מריח'), 'tick'], [L.find('הולך'), 'whoosh', .6]], draw(ctx, lt, t, L) {
  const leave = L.find('הולך');
  const cam = angleCam(pushCam(t, lt, { x: 540, y: 900, z: 1.05, push: .04 }), lt, [[0, 'wide'], [L.find('מריח') - .1, 'close'], [leave - .05, 'wide']]);
  fieldBG(ctx, cam, PAL.sky, { emblemCol: 'rgba(255,255,255,.08)' });
  applyCam(ctx, cam, 1);
  table(ctx, 540, 1150, 900, { legH: 300 });
  const sx = kf(lt, [[0, -300], [L.lw(1) + .1, 600, backOut]]);
  cakeSlice(ctx, sx + 90, 1150, 1.5, -.05);
  if (lt < leave) {
    const sniff = Math.sin(lt * 22) * (lt > L.find('מריח') ? 3 : 0);
    drawCat(ctx, { x: 330, y: 1150, s: 760, shadow: false, tail: t * 2.2, headTilt: kf(lt, [[0, 0], [L.find('מריח'), .14]]) + sniff * .004,
      face: { eyes: 'open', look: kf(lt, [[0, [0, 0]], [L.lw(2), [.9, .6]]]), mouth: lt > L.find('מריח') ? 'o' : 'flat' } });
    if (lt > L.find('מריח')) for (let k = 0; k < 3; k++) { const p = ((lt * 1.4) + k / 3) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.moveTo(560 - p * 120, 1060 - p * 140 - k * 20); ctx.quadraticCurveTo(520 - p * 120, 1040 - p * 140, 500 - p * 140, 1060 - p * 160); stroke(ctx, '#fff', 8); ctx.globalAlpha = 1; }
  } else {
    const w = lt - leave;
    drawCatSide(ctx, { x: 380 - w * 520, y: 1150, s: 620, walking: true, walk: w * 11, flip: true, shadow: false, face: { eyes: 'half', mouth: 'flat', look: [.8, 0] } });
    puff(ctx, 470 - w * 300, 1130, 50, clamp(1 - w * 2), '#fff', 8);
  }
} });

// 2 · the answer with one number: 247 letters missing from the sweet gene
SHOT(2, { tag: 'מתוק: 0', cues: L => [[L.find('247') - .05, 'impact'], [L.find('247') + .1, 'whoosh', .5]], draw(ctx, lt, t, L) {
  const n = L.find('247');
  const sh = hit(lt, n, 26);
  const cam = angleCam(pushCam(t, lt, { y: 900, z: 1.02, push: .05 }), lt, [[0, 'wide'], [n - .05, 'dutch']]); cam.x += sh[0]; cam.y += sh[1];
  fieldBG(ctx, cam, PAL.forest, { emblemCol: 'rgba(255,255,255,.06)', super: { x: 300, y: 1300, rot: -.3 } });
  applyCam(ctx, cam, 1);
  tag(ctx, 'הגן של הטעם המתוק', 540, 560, pop(lt, .15), { size: 50 });
  geneStrip(ctx, 540, 820, 7, t, { tile: 90, seed: 11, gap: [3, 5], fall: inv(n - .15, n + .9, lt) });
  bigNumber(ctx, 247, 540, 1040, lt, n, { size: 300, count: true, from: 0, countDur: .55 });
} });

// 4 · "But…" — freeze, colour drains, music stops; then: not a defect
SHOT(3, { but: true, tag: 'מתוק: 0', cues: L => [[L.find('פגם') + .25, 'tick'], [L.find('בשר'), 'pop'], [L.find('מתוק'), 'boing', .7]], draw(ctx, lt, t, L) {
  const p = L.find('פגם'), m = L.find('בשר'), sw = L.find('מתוק');
  const cam = pushCam(t, lt, { y: 960, z: 1.06, push: .02, shake: 2 });
  fieldBG(ctx, cam, PAL.paper, { emblemCol: 'rgba(232,100,30,.08)' });
  applyCam(ctx, cam, 1);
  const kw = pop(lt, p - .15, .4);
  if (kw > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(kw, kw); text(ctx, 'פגם', 0, 0, 220, { font: FONT.poster, fill: PAL.ink }); ctx.restore(); }
  const ks = easeOut(inv(p + .2, p + .55, lt)); if (ks > 0) line(ctx, 330, 560, lerp(330, 750, ks), 480, 26, PAL.tang);
  const km = pop(lt, m - .1); if (km > 0) { ctx.save(); ctx.translate(830, 800); ctx.scale(km, km); steak(ctx, 0, 0, 1.1, -.15); ctx.restore(); tag(ctx, 'בשר', 830, 650, km, { size: 46 }); }
  const kc = pop(lt, sw - .1); if (kc > 0) { sugarCube(ctx, 250, 800, kc, .2); const kx = easeOut(inv(sw + .15, sw + .4, lt)); if (kx > 0) { line(ctx, 170, 720, lerp(170, 330, kx), lerp(720, 880, kx), 18, PAL.tang); line(ctx, 330, 720, lerp(330, 170, kx), lerp(720, 880, kx), 18, PAL.tang); } }
  drawCat(ctx, { x: 540, y: 1240, s: 560, tail: t * 1.5, squash: beat(lt, [m, sw], .6), headTilt: lt > sw ? -.1 : 0, pawUp: kf(lt, [[p, 0], [p + .35, .8, backOut]]), pawPoint: .4,
    face: { eyes: lt > p ? 'open' : 'wide', look: [0, -.4], mouth: lt > p + .3 ? 'smug' : 'o', brow: lt > p ? .6 : 0 } });
} });

// 4 · what does work: tuna lights up his tongue
SHOT(4, { tag: 'טונה: 10/10', cues: L => [[L.find('הלשון'), 'pop'], [L.find('טונה') - .05, 'impact', .8], [L.find('טונה') + .2, 'ding']], draw(ctx, lt, t, L) {
  const ton = L.find('הלשון'), tu = L.find('טונה'), two = tu - .1;
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .04 }), lt, [[0, 'wide'], [tu - .05, 'low']]);
  fieldBG(ctx, cam, PAL.tang, { emblemCol: 'rgba(150,50,0,.12)', super: { x: 200, y: 600 } });
  applyCam(ctx, cam, 1);
  const kt = pop(lt, tu - .1);
  if (kt > 0) { ctx.save(); ctx.translate(260, 1080); ctx.scale(kt, kt); tunaCan(ctx, 0, 0, 1.3, { open: lt > tu + .3 }); ctx.restore(); tag(ctx, 'טונה', 260, 880, kt, { size: 52, dot: PAL.sky }); }
  const lit = easeOut(inv(tu + .1, tu + .5, lt));
  tongueIcon(ctx, 830, 560, .75 * pop(lt, ton - .2), lit);
  const lit2 = lt > tu;
  drawCat(ctx, { x: lit2 ? 640 : 540, y: 1250, s: 520, tail: t * (lit2 ? 5 : 2), tailAmp: lit2 ? .5 : .3, bob: hop(lt, [tu + .05]) * 40, squash: beat(lt, [ton, tu + .4], .6),
    headTilt: lit2 ? 0 : Math.sin(lt * 2) * .12, pawUp: lit2 ? .6 : 0,
    face: { eyes: lit2 ? 'happy' : 'open', mouth: lit2 ? 'grin' : 'o', look: lit2 ? [-.8, 0] : [Math.sin(lt * 1.7) * .8, -.4], blush: lit2, brow: lit2 ? 0 : .4 } });
  if (!lit2) for (let k = 0; k < 3; k++) questionMark(ctx, 300 + k * 230, 520 - (k % 2) * 50, 110 * pop(lt, .2 + k * .15), [PAL.sun, PAL.paper, PAL.sky][k], (k - 1) * .2);
  for (let k = 0; k < 2; k++) { const p = easeIn(inv(two + k * .25, two + k * .25 + .9, lt)); if (p <= 0 || p >= 1) continue;
    const x = lerp(360, 740, p), y = lerp(980, 990, p) - Math.sin(p * Math.PI) * 300; circle(ctx, x, y, 26); fill(ctx, k ? PAL.sky : PAL.sun); sparkle(ctx, x, y, 50, 1 - p); }
} });

// 5 · the useful tip, with the real product from the store (a treat with no sugar)
SHOT(5, { tag: 'טונה: 10/10', cues: L => [[L.find('במקום'), 'whoosh', .6], [L.find('חטיף') - .05, 'pop'], [L.find('סוכר'), 'impact', .8]], draw(ctx, lt, t, L) {
  const ins = L.find('במקום'), tr = L.find('חטיף'), su = L.find('סוכר');
  const cam = angleCam(pushCam(t, lt, { y: 920, z: 1, push: .03 }), lt, [[0, 'wide'], [su - .05, 'close']]);
  fieldBG(ctx, cam, PAL.sun, { emblemCol: 'rgba(150,90,0,.10)', super: { x: 880, y: 1300, rot: .4 } });
  applyCam(ctx, cam, 1);
  const kh = pop(lt, .05); if (kh > 0) { ctx.save(); ctx.translate(540, 440); ctx.scale(kh, kh); ctx.rotate(-.03); text(ctx, 'הטיפ שלנו', 0, 0, 120, { fill: PAL.forest, font: FONT.display }); ctx.restore(); }
  // the cake slides out, the product slides in
  const out_ = easeIn(inv(ins, ins + .35, lt)); if (out_ < 1) cakeSlice(ctx, 540 - out_ * 900, 860, 1.6 * pop(lt, .1), -.05);
  const kp = pop(lt, ins + .25, .55);
  if (kp > 0) productDisc(ctx, IMG.treat, 640, 820, 520, { k: kp, col: PAL.paper, rot: .04 * Math.sin(t * 2) });
  const ks = pop(lt, su - .1, .5);
  if (ks > 0) { ctx.save(); ctx.translate(840, 600); ctx.rotate(.18); ctx.scale(ks, ks); burst(ctx, 0, 0, 120, 14, PAL.tang, 7); text(ctx, 'בלי', 0, -26, 54, { fill: '#fff' }); text(ctx, 'סוכר', 0, 34, 54, { fill: '#fff' }); ctx.restore(); }
  const hp = hop(lt, [ins + .3, su]);
  drawCat(ctx, { x: 270, y: 1250, s: 420, tail: t * 4, tailAmp: .5, bob: hp * 26, squash: beat(lt, [tr + .38, su + .38], .5), pawUp: lt > su ? .7 : 0,
    face: { eyes: lt > tr ? 'happy' : 'open', mouth: lt > tr ? 'grin' : 'o', blush: lt > su, look: [.9, -.3] } });
} });

// 6 · the invitation: where we are (pin drops on Netanya), the cat runs there
SHOT(6, { tr: 'cut', cues: L => [[L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact'], [L.find('מטטה'), 'sparkle', .7]], draw(ctx, lt, t, L) {
  const at = L.find('מטטה'), nt = L.find('נתניה'), st = L.find('ויצמן');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'low']]);
  fieldBG(ctx, cam, PAL.leaf, { emblemCol: 'rgba(255,255,255,.07)', super: { x: 260, y: 520, rot: -.2 } });
  applyCam(ctx, cam, 1);
  const kl = pop(lt, at - .25, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(kl, kl); ctx.rotate(-.02); text(ctx, 'אקונה מטטה', 0, 0, 112, { fill: PAL.cream, sw: 18, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' }); ctx.restore(); }
  const ka = pop(lt, st - .1); if (ka > 0) tag(ctx, 'ויצמן 24', 540, 860, ka, { size: 56, bg: PAL.paper });
  const drop = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) mapPin(ctx, 780, 1150 + drop, 1.1, PAL.tang);
  const kn = pop(lt, nt + .05); if (kn > 0) tag(ctx, 'נתניה', 780, 1205, kn, { size: 56, bg: PAL.sun });
  const run = easeOut(inv(0, nt, lt));
  drawCatSide(ctx, { x: lerp(-120, 330, run), y: 1240 - hop(lt, [nt + .05]) * 70, s: 330, walking: run < 1, walk: lt * 14, face: { eyes: 'happy', mouth: 'grin', look: [.8, 0] } });
} });

END({ bridge: 'חתולים יודעים מה טעים להם.', lines: ['חטיפים ומזון לחתולים', '15 שנה בנתניה'] });

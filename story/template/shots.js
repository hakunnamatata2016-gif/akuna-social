// ============================================================
//  "Why doesn't a cat care about cake?"  (trivia · format: explainer · hook: question)
//  One shot per script line. Times: lt = seconds inside the shot, L.find('word') = when the narrator says it.
//  Every action lands on a word. Faces and props stay in x 100-980, y 220-1240; captions own y 1250-1420.
// ============================================================
SERIES({ badge: 'הידעתם?' });

// 0 · HOOK — frame 0 is the whole premise with the sound off: a cake, a cat that couldn't care less
SHOT(0, { captions: false, tag: 'מתוק: ?', tr: 'whip', draw(ctx, lt, t, L) {
  const cam = pushCam(t, lt, { y: 1000, z: 1.02, push: .03 });
  room(ctx, cam, t, { window: true, wx: 790, wy: 560, frame: [240, 560] });
  applyCam(ctx, cam, 1);
  table(ctx, 700, 1040, 560);
  cake(ctx, 760, 1040, 1.1, t, {});
  for (let k = 0; k < 3; k++) sparkle(ctx, 620 + k * 120, 720 - (k % 2) * 60, 26 + 10 * Math.sin(t * 4 + k), .9);
  drawCat(ctx, { x: 280, y: 1240, s: 470, tail: t * 2, face: { eyes: 'half', look: [.7, .1], mouth: 'flat', blink: (lt > 1.6 && lt < 1.74) ? 1 : 0 }, headTilt: -.05 });
  // hook text, readable at frame 0
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'למה חתול', 540, 410, 116, { fill: PAL.cream, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' });
  text(ctx, 'לא מתרגש מעוגה?', 540, 535, 116, { fill: PAL.sun, sw: 16, stroke: PAL.forest, shadow: 'rgba(0,0,0,.3)' });
} });

// 1 · the premise, unmistakable: slice under the nose, a sniff, and he walks off
SHOT(1, { tag: 'מתוק: ?', cues: L => [[L.lw(1), 'pop'], [L.find('מריח'), 'tick'], [L.find('הולך'), 'whoosh', .6]], draw(ctx, lt, t, L) {
  const leave = L.find('הולך');
  const cam = pushCam(t, lt, { x: 540, y: 900, z: 1.05, push: .04 });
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

// 2 · who / where: 2005, Philadelphia, the cat's genes
SHOT(2, { tag: 'מתוק: ?', cues: L => [[L.lw(0), 'pop'], [L.find('פילדלפיה') + .15, 'impact', .7], [L.find('הגנים'), 'sparkle', .6]], draw(ctx, lt, t, L) {
  const cam = pushCam(t, lt, { y: 940, z: 1, push: .035 });
  lab(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  calendarPage(ctx, 320, 700, pop(lt, L.lw(0)) * 1, 'שנה', '2005', { rot: -.06 });
  const pd = L.find('פילדלפיה'), drop = kf(lt, [[pd - .2, -500], [pd + .15, 0, easeIn]]);
  if (lt > pd - .2) mapPin(ctx, 760, 900 + drop, 1.3);
  tag(ctx, 'פילדלפיה', 760, 960, pop(lt, pd + .2), { size: 48, bg: PAL.paper });
  const g = L.find('הגנים'), kg = pop(lt, g - .1, .5);
  if (kg > 0) { ctx.save(); ctx.translate(540, 1150); ctx.scale(kg, kg); geneStrip(ctx, 0, 0, 9, t, { tile: 96, seed: 3 }); ctx.restore(); magnifier(ctx, kf(lt, [[g, 300], [g + 1.4, 760]]), 1110, 90); }
} });

// 3 · the claim with one number: 247 letters missing from the sweet gene
SHOT(3, { tag: 'מתוק: 0', cues: L => [[L.find('247') - .05, 'impact'], [L.find('247') + .1, 'whoosh', .5]], draw(ctx, lt, t, L) {
  const n = L.find('247');
  const sh = hit(lt, n, 26);
  const cam = pushCam(t, lt, { y: 900, z: 1.02, push: .05 }); cam.x += sh[0]; cam.y += sh[1];
  fieldBG(ctx, cam, PAL.forest, { emblemCol: 'rgba(255,255,255,.06)', super: { x: 300, y: 1300, rot: -.3 } });
  applyCam(ctx, cam, 1);
  tag(ctx, 'הגן של הטעם המתוק', 540, 560, pop(lt, .15), { size: 50 });
  geneStrip(ctx, 540, 860, 9, t, { tile: 90, seed: 11, gap: [3, 5], fall: inv(n - .15, n + .9, lt) });
  bigNumber(ctx, 247, 540, 1080, lt, n, { size: 300, count: true, from: 0, countDur: .55 });
  const ka = fadeIn(lt, n + .5); if (ka > 0) { ctx.globalAlpha = ka; text(ctx, 'אותיות חסרות', 540, 1225, 56, { fill: PAL.cream }); ctx.globalAlpha = 1; }
} });

// 4 · "But…" — freeze, colour drains, music stops; then: not a defect
SHOT(4, { but: true, tag: 'מתוק: 0', cues: L => [[L.find('פגם') + .25, 'tick']], draw(ctx, lt, t, L) {
  const p = L.find('פגם');
  const cam = pushCam(t, lt, { y: 960, z: 1.06, push: .02, shake: 2 });
  fieldBG(ctx, cam, PAL.paper, { emblemCol: 'rgba(232,100,30,.08)' });
  applyCam(ctx, cam, 1);
  const kw = pop(lt, p - .15, .4);
  if (kw > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(kw, kw); text(ctx, 'פגם', 0, 0, 220, { font: FONT.poster, fill: PAL.ink }); ctx.restore(); }
  const ks = easeOut(inv(p + .2, p + .55, lt)); if (ks > 0) line(ctx, 330, 470, lerp(330, 750, ks), 390, 26, PAL.tang);
  drawCat(ctx, { x: 540, y: 1240, s: 560, tail: t * 1.5, pawUp: kf(lt, [[p, 0], [p + .35, .8, backOut]]), pawPoint: .4,
    face: { eyes: lt > p ? 'open' : 'wide', look: [0, -.4], mouth: lt > p + .3 ? 'smug' : 'o', brow: lt > p ? .6 : 0 } });
} });

// 5 · why, step 1: a cat eats only meat, and meat has almost no sugar
SHOT(5, { tag: 'מתוק: 0', cues: L => [[L.find('בשר'), 'pop'], [L.find('סוכר'), 'boing', .7]], draw(ctx, lt, t, L) {
  const m = L.find('בשר'), s = L.find('סוכר');
  const cam = pushCam(t, lt, { y: 960, z: 1, push: .035, vx: -8 });
  outdoor(ctx, cam, t, { horizon: 1120 });
  applyCam(ctx, cam, 1);
  drawCat(ctx, { x: 300, y: 1200, s: 520, tail: t * 2.5, face: { eyes: lt > m ? 'happy' : 'open', look: [.8, .2], mouth: lt > m ? 'grin' : 'smile' } });
  const km = pop(lt, m - .1); if (km > 0) { ctx.save(); ctx.translate(700, 1060); ctx.scale(km, km); steak(ctx, 0, 0, 1.4, -.1); ctx.restore(); tag(ctx, 'בשר', 700, 900, km, { size: 54 }); }
  const kc = pop(lt, s - .1), shrink = 1 - .7 * easeOut(inv(s + .2, s + .9, lt));
  if (kc > 0) { sugarCube(ctx, 860, 760, kc * shrink * 1.1, .2); tag(ctx, 'סוכר: כמעט 0', 820, 640, kc, { size: 42, dot: PAL.sky }); }
} });

// 6 · why, step 2: thousands of years, the sweet gene had no job (generations walk past, day and night)
SHOT(6, { tag: 'שנים: אלפי', cues: L => [[L.find('אלפי'), 'whoosh', .5], [L.find('לעבוד'), 'tick']], draw(ctx, lt, t, L) {
  const day = (Math.sin(lt * 2.2) + 1) / 2;
  const cam = pushCam(t, lt, { y: 980, z: 1, push: .02 });
  outdoor(ctx, cam, t, { horizon: 1120, top: day > .5 ? '#7CCBF0' : '#2C4E7E', bot: day > .5 ? '#E3F5FC' : '#5577A3', sunX: 540 + Math.cos(lt * 2.2) * 420, sunY: 520 - Math.sin(lt * 2.2) * 260 });
  applyCam(ctx, cam, 1);
  for (let k = 0; k < 5; k++) { const x = ((lt * 260 + k * 330) % 1800) - 400; drawCatSide(ctx, { x, y: 1180 - (k % 2) * 30, s: 300 + (k % 3) * 40, walking: true, walk: lt * 10 + k, face: { eyes: 'open', mouth: 'smile', look: [.8, 0] } }); }
  // the switch on the wall of the gene: OFF, gathering dust
  const ks = pop(lt, L.find('הגן') - .1);
  if (ks > 0) { ctx.save(); ctx.translate(540, 650); ctx.scale(ks, ks); rrect(ctx, -150, -110, 300, 220, 30); fill(ctx, PAL.paper); rrect(ctx, -50, -70, 100, 140, 20); fill(ctx, '#D9CBB8'); rrect(ctx, -38, 0, 76, 60, 14); fill(ctx, PAL.grey);
    text(ctx, 'מתוק', 0, -150, 52, { fill: PAL.cream, sw: 10, stroke: PAL.forest }); text(ctx, 'כבוי', 0, 150, 46, { fill: PAL.sun, sw: 10, stroke: PAL.forest });
    for (let i = 0; i < 4; i++) line(ctx, -150 + i * 22, -110, -150, -110 + i * 22, 3, 'rgba(255,255,255,.7)'); ctx.restore(); }
} });

// 7 · the small joke (~55-60%): he's not a snob, he just doesn't get the fuss
SHOT(7, { tag: 'מתוק: 0', cues: L => [[L.find('מתנשא'), 'tick'], [L.find('מבין'), 'boing']], draw(ctx, lt, t, L) {
  const a = L.find('מתנשא'), b = L.find('מבין');
  const cam = pushCam(t, lt, { x: 540, y: kf(lt, [[0, 980], [b, 880]]), z: kf(lt, [[0, 1.05], [b, 1.25]]), push: 0, shake: 3 });
  room(ctx, cam, t, { window: false, frame: [820, 520], rugCol: '#F7D9C4' });
  applyCam(ctx, cam, 1);
  const smug = lt > a - .2 && lt < b - .1;
  drawCat(ctx, { x: 540, y: 1230, s: 760, tail: t * 1.8, headTilt: smug ? -.12 : kf(lt, [[b, 0], [b + .4, .18, backOut]]), earL: lt > b ? .3 : 0, earR: lt > b ? -.2 : 0,
    face: { eyes: lt > b ? 'wide' : smug ? 'half' : 'open', mouth: lt > b ? 'o' : smug ? 'smug' : 'smile', look: lt > b ? [Math.sin(lt * 5), -.2] : [-.6, -.3], brow: smug ? -.5 : 0 } });
  if (smug) { sparkle(ctx, 300, 520, 50, 1); sparkle(ctx, 780, 470, 36, .9); }
  if (lt > b) for (let k = 0; k < 3; k++) questionMark(ctx, 300 + k * 240, 470 - (k % 2) * 60, 170 * pop(lt, b + k * .15), [PAL.sun, PAL.tang, PAL.sky][k], (k - 1) * .2);
} });

// 8 · what happened: 2023, tuna has two compounds that light up his tongue
SHOT(8, { tag: 'טונה: 10/10', cues: L => [[L.lw(0), 'pop'], [L.find('בטונה'), 'pop'], [L.find('שני') + .2, 'sparkle', .7], [L.find('הלשון'), 'ding']], draw(ctx, lt, t, L) {
  const tu = L.find('בטונה'), two = L.find('שני'), ton = L.find('הלשון');
  const cam = pushCam(t, lt, { y: 940, z: 1, push: .04 });
  fieldBG(ctx, cam, PAL.tang, { emblemCol: 'rgba(150,50,0,.12)', super: { x: 200, y: 600 } });
  applyCam(ctx, cam, 1);
  calendarPage(ctx, 250, 520, .7 * pop(lt, 0) * fadeOut(lt, tu, .3), 'שנה', '2023', { band: PAL.forest });
  const kt = pop(lt, tu - .1);
  if (kt > 0) { ctx.save(); ctx.translate(330, 1130); ctx.scale(kt, kt); tunaCan(ctx, 0, 0, 1.5, { open: lt > tu + .3 }); ctx.restore(); tag(ctx, 'טונה', 330, 900, kt, { size: 52, dot: PAL.sky }); }
  const lit = easeOut(inv(ton - .1, ton + .4, lt));
  tongueIcon(ctx, 740, 1090, 1.05 * pop(lt, two - .3), lit);
  for (let k = 0; k < 2; k++) { const p = easeIn(inv(two + k * .25, two + k * .25 + .9, lt)); if (p <= 0 || p >= 1) continue;
    const x = lerp(360, 740, p), y = lerp(980, 990, p) - Math.sin(p * Math.PI) * 300; circle(ctx, x, y, 26); fill(ctx, k ? PAL.sky : PAL.sun); sparkle(ctx, x, y, 50, 1 - p); }
} });

// 9 · payoff: answer the hook with a twist. Back at the party: tuna, with a candle
SHOT(9, { tag: 'טונה: 10/10', tr: 'cut', cues: L => [[L.find('טונה') - .05, 'impact', .8], [L.find('נר'), 'sparkle']], draw(ctx, lt, t, L) {
  const tn = L.find('טונה');
  const cam = pushCam(t, lt, { y: 1000, z: 1.02, push: .045 });
  room(ctx, cam, t, { window: true, wx: 790, wy: 560, frame: [240, 560] });
  applyCam(ctx, cam, 1);
  table(ctx, 700, 1040, 560);
  if (lt < tn) cake(ctx, 760, 1040, 1.1, t, {});
  else {
    const k = pop(lt, tn - .05, .5); ctx.save(); ctx.translate(760, 1040); ctx.scale(k, k); tunaCan(ctx, 0, 0, 1.25, { open: true });
    rrect(ctx, -9, -200, 18, 90, 6); fill(ctx, PAL.sky); const fl = 1 + Math.sin(t * 23) * .08; ctx.save(); ctx.translate(0, -208); ctx.scale(fl, 1 / fl); ellipse(ctx, 0, -14, 14, 26); fill(ctx, PAL.sun); ellipse(ctx, 0, -8, 7, 13); fill(ctx, '#fff'); ctx.restore(); ctx.restore();
    for (let i = 0; i < 14; i++) { const R = rng(i + 30), p = clamp((lt - tn) * .8 - R() * .2); if (p <= 0) continue; ctx.save(); ctx.translate(760 + (R() - .5) * 700 * p, 800 - 500 * p + 900 * p * p); ctx.rotate(p * 8 * R()); ctx.fillStyle = [PAL.sun, PAL.leaf, PAL.sky, PAL.tang][i % 4]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); }
  }
  const happy = lt > tn;
  drawCat(ctx, { x: 280, y: 1240, s: 470, tail: t * (happy ? 5 : 2), tailAmp: happy ? .5 : .3, squash: happy ? Math.max(0, Math.sin((lt - tn) * 12)) * .3 * clamp(1 - (lt - tn)) : 0,
    pawUp: happy ? kf(lt, [[tn + .1, 0], [tn + .5, .7, backOut]]) : 0, face: { eyes: happy ? 'happy' : 'half', mouth: happy ? 'grin' : 'flat', blush: happy, look: [.7, 0] } });
} });

END({ bridge: 'חתולים יודעים מה טעים להם.', lines: ['מזון וחטיפים לחתולים', 'משלוח מנתניה לכל השרון'] });

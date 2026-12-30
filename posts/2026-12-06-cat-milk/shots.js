// ============================================================
//  "Does a cat need milk? Myth or fact?"  ·  concept 2 (מיתוס או אמת?)  ·  look: EDITORIAL
//  Story first, not an ad (Liron, 6.12.2026): no price, no product pitch. The real can appears
//  only as the illustration of "wet food", the store is named once, at the very end.
//  One world: paper wall + kraft table. One dark beat for the twist. Ink type, hand notes.
//  lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: 'מיתוס או אמת?', look: 'editorial', brandFrom: 2.4 });
MEDIA({ food: 'media/food.jpg' });

const WALL = '#F6EBDD', WALL_LO = '#EEDCC6', TABLE = '#D9B98C', TABLE_FRONT = '#B8915F';
const MILK = '#FFFDF7', WATER = '#BEE6F7', WATER_DK = '#7CC6EA';

function studio(ctx, cam, t, o = {}) {
  const ty = o.table ?? 1180;
  applyCam(ctx, cam, .35);
  ctx.fillStyle = o.wall || WALL; ctx.fillRect(-400, -400, 1880, 2700);
  const g = ctx.createRadialGradient(860, 160, 60, 760, 420, 1300); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2700);
  const g2 = ctx.createLinearGradient(0, ty - 420, 0, ty); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, WALL_LO);
  ctx.fillStyle = g2; ctx.fillRect(-400, ty - 420, 1880, 420);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = TABLE; ctx.fillRect(-600, ty, 2280, 140);
  ctx.fillStyle = TABLE_FRONT; ctx.fillRect(-600, ty + 140, 2280, 900);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-600, ty, 2280, 6);
}
function note(ctx, str, x, y, tx, ty, k, o = {}) {
  if (k <= 0) return; const col = o.col || PAL.ink;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  text(ctx, str, x, y, o.size || 100, { font: FONT.hand, fill: col, weight: 700 });
  if (o.noLine) { ctx.restore(); return; }
  const sx = x + (o.dx ?? 0), sy = y + (o.dy ?? 50), mx = (sx + tx) / 2 + (o.bend ?? 60), my = (sy + ty) / 2;
  const e = easeOut(clamp(k)); ctx.beginPath(); ctx.moveTo(sx, sy);
  for (let i = 1; i <= 24; i++) { const u = i / 24 * e, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; ctx.lineTo(a * sx + b * mx + c * tx, a * sy + b * my + c * ty); }
  stroke(ctx, col, 6);
  if (e > .98) { const ang = Math.atan2(ty - my, tx - mx); ctx.beginPath(); ctx.moveTo(tx - 22 * Math.cos(ang - .5), ty - 22 * Math.sin(ang - .5)); ctx.lineTo(tx, ty); ctx.lineTo(tx - 22 * Math.cos(ang + .5), ty - 22 * Math.sin(ang + .5)); stroke(ctx, col, 5); }
  ctx.restore();
}
// a shallow saucer of milk, with a slow ripple
function saucer(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 8, 170, .18);
  ellipse(ctx, 0, 0, 170, 40); fill(ctx, '#FFFFFF');
  ellipse(ctx, 0, 6, 170, 34); fill(ctx, 'rgba(22,38,28,.06)');
  ellipse(ctx, 0, -6, 128, 26); fill(ctx, o.col || MILK);
  ctx.globalAlpha = .5; ellipse(ctx, -30 + 6 * Math.sin(t * 2), -10, 60, 9); stroke(ctx, 'rgba(22,38,28,.10)', 3); ctx.globalAlpha = 1;
  ellipse(ctx, 0, 0, 170, 40); stroke(ctx, 'rgba(22,38,28,.12)', 3);
  ctx.restore();
}
function waterBowl(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 0, 130, .18);
  ellipse(ctx, 0, -64, 112, 24); fill(ctx, WATER);
  ctx.globalAlpha = .7; ellipse(ctx, 20 * Math.sin(t * 1.6), -66, 40 + 10 * Math.sin(t * 3), 6); stroke(ctx, '#fff', 4); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(-124, -64); ctx.quadraticCurveTo(-104, 0, 0, 0); ctx.quadraticCurveTo(104, 0, 124, -64); ctx.closePath(); fill(ctx, PAL.leaf);
  ellipse(ctx, 0, -64, 124, 26); stroke(ctx, PAL.forest, 9);
  ctx.restore();
}
function drop(ctx, x, y, s, col = WATER_DK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(30, -20, 44, 4, 44, 22); ctx.arc(0, 22, 44, 0, Math.PI); ctx.bezierCurveTo(-44, 4, -30, -20, 0, -60); fill(ctx, col);
  ellipse(ctx, -14, 18, 9, 14, -.4); fill(ctx, 'rgba(255,255,255,.55)'); ctx.restore();
}
// a rubber stamp that thumps down on the word
function stamp(ctx, str, x, y, k, col) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); const s = 1 + (1 - clamp(k)) * .9; ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.4) * .92;
  const w = textW(ctx, str, 170, { font: FONT.poster }) + 90;
  rrect(ctx, -w / 2, -110, w, 200, 22); stroke(ctx, col, 12);
  rrect(ctx, -w / 2 + 16, -94, w - 32, 168, 14); stroke(ctx, col, 4);
  text(ctx, str, 0, -10, 170, { font: FONT.poster, fill: col });
  ctx.restore();
}
// tummy trouble: three wavy lines that wobble next to the belly
function grumble(ctx, x, y, k, t) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20; ctx.lineTo(x + u * 120 * k, y + i * 34 + Math.sin(u * 12 + t * 14 + i) * 9); } stroke(ctx, PAL.sun, 7); }
  ctx.restore();
}
// a paper plane (the DM / "send" icon), drawn as a folded sheet
function plane(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  poly(ctx, [[-90, 10], [110, -40], [-30, 70]]); fill(ctx, '#FFFFFF');
  poly(ctx, [[-30, 70], [110, -40], [-10, 30]]); fill(ctx, '#E9E2D6');
  poly(ctx, [[-90, 10], [110, -40], [-30, 70]]); stroke(ctx, 'rgba(22,38,28,.25)', 3);
  ctx.restore();
}
function headline(ctx, str, y, k, o = {}) {   // the plain-words title of the shot: what the viewer is looking at
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink }); ctx.restore();
}
function filmFrame(ctx, k) {   // the "in the movies" beat: a thin film strip border that slides in
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k);
  const ox = (1 - easeOut(k)) * 120;
  for (const side of [0, 1]) { const x = side ? 1080 - 70 + ox : -ox; ctx.fillStyle = PAL.ink; ctx.fillRect(x, 0, 70, 1920);
    for (let i = 0; i < 24; i++) { rrect(ctx, x + 20, 30 + i * 80, 30, 44, 6); fill(ctx, WALL); } }
  ctx.restore();
}

// 0 · HOOK — action at frame 0: the cat is already lapping the milk; the question in ink, a solid verdict band
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.05, 'lap', .8], [0.35, 'lap', .7], [0.65, 'lap', .8], [L.find('מיתוס'), 'tick'], [L.find('אמת'), 'pop']], draw(ctx, lt, t, L) {
  const my = L.find('מיתוס'), am = L.find('אמת');
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [my - .05, 'dutch']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const lapping = lt < my, lap = lapping ? Math.max(0, Math.sin(lt * 21)) : 0;
  saucer(ctx, lapping ? 660 : 840, 1175, lapping ? .9 : .8, t);
  if (lapping) for (let i = 0; i < 5; i++) { const R = rng(i + 7), ph = (lt * 2.2 + R()) % 1; circle(ctx, 660 + (R() - .5) * 160 + (R() - .5) * 120 * ph, 1140 - Math.sin(ph * Math.PI) * 90, 10 * (1 - ph) + 3); fill(ctx, MILK); }
  if (lapping) drawCatSide(ctx, { x: 330, y: 1185, s: 420, headDrop: 34, headTilt: .35 + .06 * lap, tongue: lap, face: { eyes: 'happy', mouth: 'smile' } });
  else drawCat(ctx, { x: 560, y: 1205, s: 430, tail: t * 2.4, bob: hop(lt, [my - .05]) * 40, squash: beat(lt, [my, am], .6),
    headTilt: lt > am ? -.2 : .2, face: { eyes: 'wide', look: [0, -.2], mouth: 'o', brow: .6 } });
  if (lapping) for (let i = 0; i < 2; i++) { const y = 1080 - ((lt * 1.6 + i * .5) % 1) * 140; ctx.globalAlpha = .9; heart(ctx, 720 + i * 80, y - 60, 30, PAL.pink); ctx.globalAlpha = 1; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kb = 1 + .04 * hop(lt, [0.2]);
  ctx.save(); ctx.translate(540, 410); ctx.scale(kb, kb); text(ctx, 'חתול צריך חלב?', 0, 0, 132, { fill: PAL.ink }); ctx.restore();
  // verdict band: solid forest, cream type, the active word lights up in sun
  rrect(ctx, 200, 488, 680, 116, 58); fill(ctx, PAL.forest);
  const onM = lt > my - .05 && lt < am - .05, onA = lt > am - .05;
  text(ctx, 'מיתוס', 690, 548, 76, { fill: onM ? PAL.sun : PAL.cream });
  text(ctx, 'או', 540, 548, 50, { font: FONT.body, fill: PAL.cream });
  text(ctx, 'אמת', 390, 548, 76, { fill: onA ? PAL.sun : PAL.cream });
} });

// 1 · "in the movies it looks cute": film strip slides in, sepia warmth, hearts — the cliché, played straight
SHOT(1, { cues: L => [[L.find('בסרטים'), 'whoosh', .5], [L.find('שותים'), 'lap', .7], [L.find('שותים') + .3, 'lap', .7], [L.find('חלב'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const fm = L.find('בסרטים'), lk = L.find('שותים'), sc = L.find('חלב');
  const cam = angleCam(pushCam(t, lt, { x: 540, y: 980, z: 1.06, push: .04 }), lt, [[0, 'wide'], [sc - .05, 'close']]);
  studio(ctx, cam, t, { table: 1160, wall: '#F3E1C6' });
  applyCam(ctx, cam, 1);
  saucer(ctx, 740, 1165, 1, t);
  const lap = Math.max(0, Math.sin(lt * 20));
  drawCatSide(ctx, { x: 400, y: 1170, s: 460, headDrop: 34, headTilt: .35 + .06 * lap, tongue: lt < sc ? lap : 0, face: { eyes: 'happy', mouth: 'smile', blush: lt > sc } });
  const kh = inv(sc - .1, sc + .5, lt);
  for (let i = 0; i < 6; i++) { const R = rng(i + 21), ph = clamp(kh * 1.3 - R() * .3); if (ph <= 0) continue;
    ctx.globalAlpha = 1 - ph * .7; heart(ctx, 300 + R() * 520, 900 - ph * (300 + R() * 200), 34 + R() * 26, i % 2 ? PAL.pink : PAL.rose); ctx.globalAlpha = 1; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  headline(ctx, 'בסרטים:', 410, inv(fm - .1, fm + .3, lt), { size: 70, font: FONT.body, col: PAL.tang });
  headline(ctx, 'חתול שותה חלב', 520, inv(fm + .1, fm + .5, lt), { size: 104 });
  ctx.fillStyle = `rgba(160,110,40,${.10 * clamp(inv(fm - .2, fm + .3, lt))})`; ctx.fillRect(0, 0, W, H);
  filmFrame(ctx, inv(fm - .2, fm + .3, lt));
} });

// 2 · the twist (dark beat): lactose — and the belly pays
SHOT(2, { but: true, dark: true, cues: L => [[L.find('מעכלים'), 'impact', .8], [L.find('הבטן'), 'gurgle', .9], [L.find('כואבת'), 'boing', .5]], draw(ctx, lt, t, L) {
  const lc = L.find('מעכלים'), bt = L.find('הבטן'), ad = L.find('הבוגרים');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.03, push: .02, shake: 2 }), lt, [[0, 'dutch'], [bt - .05, 'wide']]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAL.forest; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  const ka = easeOut(inv(ad - .1, ad + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'חתול בוגר', 540, 450, 80, { font: FONT.display, fill: PAL.cream }); ctx.restore(); }
  const kw = pop(lt, lc - .15, .4);
  if (kw > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(kw, kw); text(ctx, 'לא מעכל חלב', 0, 0, 170, { font: FONT.poster, fill: PAL.sun }); ctx.restore(); }
  const kb = pop(lt, bt - .1, .4);
  if (kb > 0) { ctx.save(); ctx.translate(540, 750); ctx.scale(kb, kb); rrect(ctx, -210, -54, 420, 108, 54); fill(ctx, PAL.tang); text(ctx, 'כאב בטן', 0, 4, 76, { fill: PAL.cream }); ctx.restore(); }
  const sick = lt > bt;
  drawCat(ctx, { x: 520, y: 1240, s: 320, tail: t * (sick ? .8 : 1.6), squash: beat(lt, [lc, bt], .7) + (sick ? .04 * Math.sin(lt * 40) * Math.exp(-(lt - bt) * 2) : 0), bob: hop(lt, [bt + .05]) * 18,
    headTilt: sick ? -.12 : .06,
    face: { eyes: sick ? 'wide' : (lt > lc ? 'wide' : 'open'), look: sick ? [0, 0] : [0, -.4], mouth: sick ? 'flat' : 'o', brow: sick ? .9 : .5, blush: sick } });
  grumble(ctx, 190, 1080, inv(bt - .05, bt + .3, lt), t);
  note(ctx, 'אאוץ׳', 240, 950, 280, 1060, inv(bt + .15, bt + .55, lt), { col: PAL.sun, dy: 50, bend: 30, size: 110 });
} });

// 3 · verdict: the MYTH stamp thumps down, the milk slides away, a water bowl lands
SHOT(3, { cues: L => [[L.find('מיתוס'), 'impact', .9], [L.find('מים') - .2, 'whoosh', .6], [L.find('מים'), 'pop']], draw(ctx, lt, t, L) {
  const my = L.find('מיתוס'), wa = L.find('מים');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1, push: .035 }), lt, [[0, 'wide'], [my - .05, 'close'], [wa - .05, 'wide']]);
  const sh = hit(lt, my, 18); cam.x += sh[0]; cam.y += sh[1];
  studio(ctx, cam, t, { table: 1200 });
  applyCam(ctx, cam, 1);
  const out = easeIn(inv(wa - .35, wa - .05, lt));
  if (out < 1) saucer(ctx, 560 - out * 900, 1190, 1.1, t);
  const kb = pop(lt, wa - .05, .45); if (kb > 0) { ctx.save(); ctx.translate(600, 1200 - (1 - kb) * 60); waterBowl(ctx, 0, 0, 1.05 * (.8 + .2 * kb), t); ctx.restore();
    for (let i = 0; i < 3; i++) drop(ctx, 450 + i * 150, 900 - 40 * Math.sin(t * 2 + i), .55 * kb); }
  const kst = inv(my - .12, my + .08, lt);
  if (lt < wa - .1) { stamp(ctx, 'מיתוס', 540, 620, kst, PAL.tang); headline(ctx, 'חלב לא בשביל חתולים', 880, inv(my + .2, my + .5, lt), { size: 70, font: FONT.body }); }
  else { headline(ctx, 'מה כן?', 430, 1, { size: 70, font: FONT.body, col: PAL.tang }); headline(ctx, 'מים טריים', 560, inv(wa - .1, wa + .2, lt), { size: 150, font: FONT.poster, col: PAL.sky }); }
  drawCat(ctx, { x: 200, y: 1215, s: 330, tail: t * 4, tailAmp: .5, bob: hop(lt, [wa + .05]) * 44, squash: beat(lt, [my], .7),
    headTilt: lt > wa ? .15 : -.1, face: { eyes: lt > wa ? 'happy' : (lt > my ? 'wide' : 'open'), mouth: lt > wa ? 'grin' : (lt > my ? 'o' : 'smile'), look: [.9, -.1] } });
} });

// 4 · the useful tip: a real can (from the store's shelf, no price), and the number sits on it: 75% water
SHOT(4, { cues: L => [[L.find('רטוב'), 'whoosh', .5], [L.find('75'), 'impact', .8], [L.find('אחוז') + .5, 'pop']], draw(ctx, lt, t, L) {
  const wt = L.find('רטוב'), n = L.find('75'), dr = L.find('מים') + .35;
  const cam = angleCam(pushCam(t, lt, { y: 900, z: 1, push: .03 }), lt, [[0, 'dutch'], [wt - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, wt - .15, .5);
  if (kp > 0) { ctx.save(); ctx.translate(710, 840 + (1 - kp) * 80); ctx.scale(.9 + .1 * kp, .9 + .1 * kp); photo(ctx, IMG.food, 0, 0, 420, 420, { frame: 18, r: 6, rot: .03, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); }
  headline(ctx, 'טיפ: אוכל רטוב', 400, inv(wt - .3, wt + .1, lt), { size: 96 });
  // the water line rises inside the frame: a blue band that fills to 75%
  const kf75 = easeOut(inv(n - .05, n + .6, lt));
  if (kf75 > 0) { ctx.save(); ctx.translate(710, 840); ctx.rotate(.03); ctx.globalAlpha = .38; ctx.fillStyle = WATER_DK; ctx.fillRect(-210, 210 - 420 * .75 * kf75, 420, 420 * .75 * kf75); ctx.restore(); }
  bigNumber(ctx, 75, 280, 700, lt, n, { size: 230, count: true, from: 0, countDur: .55, suffix: '%', fill: PAL.sky });
  note(ctx, 'מים', 290, 860, 500, 900, inv(n + .3, n + .7, lt), { col: PAL.sky, dy: 40, bend: -30, size: 100 });
  drawCat(ctx, { x: 250, y: 1255, s: 300, tail: t * 3, tailAmp: .45, squash: beat(lt, [n], .6), bob: hop(lt, [dr + .05]) * 34,
    pawUp: lt > n && lt < dr ? .7 : 0, pawPoint: .3,
    face: { eyes: lt > dr ? 'happy' : (lt > n ? 'wide' : 'open'), mouth: lt > dr ? 'grin' : (lt > n ? 'o' : 'smile'), look: lt > n ? [.8, -.6] : [.6, -.2] } });
} });

// 5 · the share ask: a paper plane flies from the cat to "someone who still pours milk"
SHOT(5, { cues: L => [[L.find('שלחו'), 'whoosh', .7], [L.find('חלב'), 'pop']], draw(ctx, lt, t, L) {
  const se = L.find('שלחו'), mk = L.find('חלב');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .03 }), lt, [[0, 'wide'], [mk - .05, 'dutch']]);
  studio(ctx, cam, t, { table: 1220 });
  applyCam(ctx, cam, 1);
  const kt = easeOut(inv(.05, .45, lt)); if (kt > 0) { ctx.save(); ctx.globalAlpha = kt; text(ctx, 'שלחו את זה', 540, 500, 118, { fill: PAL.ink }); text(ctx, 'למי שעוד נותן לחתול חלב', 540, 625, 76, { font: FONT.body, fill: PAL.tang }); ctx.restore(); }
  const fly = ease(inv(se, se + 1.3, lt));
  if (lt > se - .1) { const px = lerp(330, 860, fly), py = lerp(1000, 760, fly) - Math.sin(fly * Math.PI) * 160;
    ctx.save(); ctx.setLineDash([14, 16]); ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30 * fly; ctx.lineTo(lerp(330, 860, u), lerp(1000, 760, u) - Math.sin(u * Math.PI) * 160); } stroke(ctx, 'rgba(22,38,28,.35)', 5); ctx.restore();
    plane(ctx, px, py, 1.1, lerp(-.3, -.6, fly)); }
  const kd = pop(lt, mk - .1, .4); if (kd > 0) { ctx.save(); ctx.translate(860, 1120); ctx.scale(kd, kd); saucer(ctx, 0, 0, .8, t); ctx.restore(); note(ctx, '?!', 860, 960, 860, 1060, kd, { noLine: true, col: PAL.tang, size: 110 }); }
  drawCat(ctx, { x: 290, y: 1230, s: 360, tail: t * 3, tailAmp: .5, squash: beat(lt, [se], .6), bob: hop(lt, [mk + .05]) * 30,
    pawUp: lt > se - .1 && lt < se + .6 ? .9 : 0, pawPoint: .2, headTilt: Math.sin(lt * 3) * .08,
    face: { eyes: lt > mk ? 'half' : 'open', mouth: lt > mk ? 'smug' : 'grin', look: [.9, -.3], brow: lt > mk ? .4 : 0 } });
} });

// 6 · the only store moment: the name in ink, the address as a quiet line, a pin drops on Netanya
SHOT(6, { tr: 'cut', cues: L => [[L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const at = L.find('מטטה'), nt = L.find('נתניה'), st = L.find('ויצמן'), q = L.find('שאלות');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  const kl = pop(lt, at - .25, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 620); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 132, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'חנות החיות · ויצמן 24', 540, 760, 54, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { shadow(ctx, 800, 1235, 60, .2); mapPin(ctx, 800, 1170 + dropY, 1.1, PAL.tang); }
  note(ctx, 'נתניה', 800, 900, 800, 1040, inv(nt + .05, nt + .4, lt), { col: PAL.tang, dy: 46, bend: 0 });
  waterBowl(ctx, 520, 1230, .6, t);
  const run = easeOut(inv(0, Math.max(.6, at), lt));
  drawCatSide(ctx, { x: lerp(-120, 300, run), y: 1240 - hop(lt, [nt + .05]) * 70, s: 320, walking: run < 1, walk: lt * 14, face: { eyes: 'happy', mouth: 'grin', look: [.8, 0] } });
} });

END({ bridge: 'מים, לא חלב. הוא יודה לכם.', lines: ['מזון, חטיפים ועצות לחתולים', '15 שנה בנתניה'] });

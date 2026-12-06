// ============================================================
//  Store ad v3: Blue Panther tuna & taurine  ·  look: EDITORIAL (6.12.2026)
//  Art direction: one world (a warm paper-and-kraft tabletop set, like a small stop-motion studio),
//  ink typography without fat outlines, hand-written annotations instead of sticker pills,
//  the real product as a framed photo, one dark beat for the twist. No colour-field rainbow.
//  One shot per script line. lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: 'מהמדף שלנו', look: 'editorial' });
MEDIA({ treat: 'media/treat.jpg' });

const WALL = '#F6EBDD', WALL_LO = '#EEDCC6', TABLE = '#D9B98C', TABLE_FRONT = '#B8915F';

// the set: paper wall with a soft key light from the top right, kraft tabletop with a front edge
function studio(ctx, cam, t, o = {}) {
  const ty = o.table ?? 1180;
  applyCam(ctx, cam, .35);
  ctx.fillStyle = WALL; ctx.fillRect(-400, -400, 1880, 2700);
  const g = ctx.createRadialGradient(860, 160, 60, 760, 420, 1300); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2700);
  const g2 = ctx.createLinearGradient(0, ty - 420, 0, ty); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, WALL_LO);
  ctx.fillStyle = g2; ctx.fillRect(-400, ty - 420, 1880, 420);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = TABLE; ctx.fillRect(-600, ty, 2280, 140);
  ctx.fillStyle = TABLE_FRONT; ctx.fillRect(-600, ty + 140, 2280, 900);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-600, ty, 2280, 6);
}
// a hand-written note with a thin line that draws itself towards what it points at
function note(ctx, str, x, y, tx, ty, k, o = {}) {
  if (k <= 0) return; const col = o.col || PAL.ink;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  text(ctx, str, x, y, o.size || 100, { font: FONT.hand, fill: col, weight: 700 });
  const sx = x + (o.dx ?? 0), sy = y + (o.dy ?? 50), mx = (sx + tx) / 2 + (o.bend ?? 60), my = (sy + ty) / 2;
  const e = easeOut(clamp(k)); ctx.beginPath(); ctx.moveTo(sx, sy);
  for (let i = 1; i <= 24; i++) { const u = i / 24 * e, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; ctx.lineTo(a * sx + b * mx + c * tx, a * sy + b * my + c * ty); }
  stroke(ctx, col, 6);
  if (e > .98) { const ang = Math.atan2(ty - my, tx - mx); ctx.beginPath(); ctx.moveTo(tx - 22 * Math.cos(ang - .5), ty - 22 * Math.sin(ang - .5)); ctx.lineTo(tx, ty); ctx.lineTo(tx - 22 * Math.cos(ang + .5), ty - 22 * Math.sin(ang + .5)); stroke(ctx, col, 5); }
  ctx.restore();
}
function sweetTreat(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 0, 46, 90, .18);
  rrect(ctx, -90, -40, 180, 80, 36); fill(ctx, '#D9A066');
  rrect(ctx, -80, -44, 160, 60, 30); fill(ctx, PAL.rose);
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); ctx.save(); ctx.translate(-62 + R() * 124, -34 + R() * 38); ctx.rotate(R() * 3); rrect(ctx, -9, -3, 18, 6, 3); fill(ctx, i % 3 ? '#fff' : PAL.sun); ctx.restore(); }
  ctx.restore();
}
function lineEye(ctx, x, y, s, col) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, -62, 70, 0); ctx.quadraticCurveTo(0, 62, -70, 0); stroke(ctx, col, 9);
  circle(ctx, 0, 0, 22); fill(ctx, col); ctx.restore(); }
function lineHeart(ctx, x, y, s, col) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.bezierCurveTo(-90, -10, -60, -80, 0, -36); ctx.bezierCurveTo(60, -80, 90, -10, 0, 46); stroke(ctx, col, 9); ctx.restore(); }

// 0 · HOOK — frame 0 reads without sound: the question in ink, a cat with his back half-turned to a sweet treat
SHOT(0, { captions: false, tr: 'whip', draw(ctx, lt, t, L) {
  const no = L.find('לא'), tr = L.find('בחטיף');
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [tr - .05, 'face']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  shadow(ctx, 330, 1190, 120, .16); bowl(ctx, 330, 1180, 1, PAL.rose); sweetTreat(ctx, 330, 1085, .78, -.06 + .02 * Math.sin(t * 3));
  const turn = lt > no;
  drawCat(ctx, { x: 730, y: 1200, s: 480, tail: t * 2.4, squash: beat(lt, [no, tr], .6), headTilt: turn ? .18 : .04,
    face: { eyes: turn ? 'half' : 'open', look: turn ? [.8, -.4] : [-.7, .2], mouth: turn ? 'smug' : 'flat', brow: turn ? .55 : 0, blink: (lt > 1.4 && lt < 1.54) ? 1 : 0 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'למה החתול שלכם', 540, 430, 104, { fill: PAL.ink });
  const kb = 1 + .05 * hop(lt, [tr]);
  ctx.save(); ctx.translate(540, 565); ctx.scale(kb, kb); text(ctx, 'לא נוגע בחטיף?', 0, 0, 132, { fill: PAL.tang }); ctx.restore();
} });

// 1 · the premise: he sniffs, looks straight at you, and walks off
SHOT(1, { cues: L => [[L.find('מריח'), 'tick'], [L.find('מסתכל'), 'pop'], [L.find('הולך'), 'whoosh', .6]], draw(ctx, lt, t, L) {
  const sn = L.find('מריח'), lk = L.find('מסתכל'), leave = L.find('הולך');
  const cam = angleCam(pushCam(t, lt, { x: 560, y: 960, z: 1.06, push: .04 }), lt, [[0, 'wide'], [lk - .05, 'face'], [leave - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1150 });
  applyCam(ctx, cam, 1);
  sweetTreat(ctx, 760, 1095, 1, -.05);
  note(ctx, 'חטיף רגיל. סוכר.', 760, 780, 760, 1020, inv(sn - .1, sn + .5, lt), { bend: -70 });
  if (lt < leave) {
    const sniff = Math.sin(lt * 22) * (lt > sn ? 3 : 0), looking = lt > lk;
    drawCat(ctx, { x: 360, y: 1160, s: 640, tail: t * 2.2, bob: hop(lt, [lk]) * 22, headTilt: looking ? -.08 : kf(lt, [[0, 0], [sn, .14]]) + sniff * .004,
      face: { eyes: looking ? 'open' : (lt > sn ? 'half' : 'open'), look: looking ? [0, .1] : [.9, .5], mouth: looking ? 'flat' : (lt > sn ? 'o' : 'flat'), brow: looking ? .7 : 0 } });
  } else {
    const w = lt - leave;
    drawCatSide(ctx, { x: 360 - w * 560, y: 1160, s: 560, walking: true, walk: w * 11, flip: true, face: { eyes: 'half', mouth: 'flat', look: [.8, 0] } });
  }
} });

// 2 · the twist (dark beat): cats can't taste sweet. At all. They want meat.
SHOT(2, { but: true, dark: true, cues: L => [[L.find('מתוק'), 'impact', .8], [L.find('מתוק') + .5, 'tick'], [L.find('בשר'), 'pop']], draw(ctx, lt, t, L) {
  const sw = L.find('מתוק'), al = L.find('מתוק') + .5, m = L.find('בשר');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.03, push: .02, shake: 2 }), lt, [[0, 'dutch'], [m - .05, 'wide']]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAL.forest; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  const kw = pop(lt, sw - .15, .4);
  if (kw > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(kw, kw); text(ctx, 'מתוק', 0, 0, 300, { font: FONT.poster, fill: PAL.cream }); ctx.restore(); }
  const ks = easeOut(inv(al - .05, al + .25, lt)); if (ks > 0) line(ctx, 300, 560, lerp(300, 790, ks), lerp(560, 470, ks), 22, PAL.tang);
  const km = pop(lt, m - .1); if (km > 0) { ctx.save(); ctx.translate(820, 930); ctx.scale(km, km); steak(ctx, 0, 0, 1.0, -.15); ctx.restore(); }
  note(ctx, 'בשר!', 860, 740, 830, 860, inv(m, m + .4, lt), { col: PAL.sun, dy: 56, bend: 40, size: 120 });
  drawCat(ctx, { x: 400, y: 1240, s: 450, tail: t * 1.6, squash: beat(lt, [sw, al, m], .6), bob: hop(lt, [m + .05]) * 30,
    headTilt: lt > m ? .12 : -.06, pawUp: kf(lt, [[m - .1, 0], [m + .25, .8, backOut]]), pawPoint: .4,
    face: { eyes: lt > m ? 'happy' : (lt > al ? 'wide' : 'open'), look: lt > m ? [.8, -.3] : [-.7, -.3], mouth: lt > m ? 'grin' : 'flat', brow: lt < m ? .6 : 0 } });
} });

// 3 · the real product, framed like a print on the table, notes written onto the set
SHOT(3, { cues: L => [[L.find('בלו') - .1, 'whoosh', .6], [L.find('בלו'), 'impact', .8], [L.find('טונה'), 'pop'], [L.find('טאורין'), 'ding']], draw(ctx, lt, t, L) {
  const bp = L.find('בלו'), tu = L.find('טונה'), ta = L.find('טאורין');
  const cam = angleCam(pushCam(t, lt, { y: 900, z: 1, push: .035 }), lt, [[0, 'wide'], [bp - .05, 'close'], [ta - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, bp - .15, .5);
  if (kp > 0) { ctx.save(); ctx.translate(560, 760 + (1 - kp) * 80); ctx.scale(.9 + .1 * kp, .9 + .1 * kp); photo(ctx, IMG.treat, 0, 0, 520, 600, { frame: 20, r: 6, rot: -.035, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); }
  note(ctx, 'טונה אמיתית', 250, 430, 380, 560, inv(tu - .1, tu + .4, lt), { bend: -40 });
  note(ctx, '+ טאורין', 880, 1120, 760, 1000, inv(ta - .1, ta + .4, lt), { dy: -50, bend: 50 });
  drawCat(ctx, { x: 190, y: 1260, s: 300, tail: t * 5, tailAmp: .5, bob: hop(lt, [bp + .05, ta]) * 40, squash: beat(lt, [bp + .45, tu + .4], .6),
    pawUp: lt > bp ? .7 : 0, face: { eyes: lt > bp ? 'wide' : 'open', mouth: lt > bp ? (lt > tu ? 'grin' : 'o') : 'smile', blush: lt > tu, look: [.9, -.6] } });
} });

// 4 · the useful tip, set as a poster: one huge word, two line icons, the cat reacting
SHOT(4, { cues: L => [[L.find('טאורין'), 'impact', .7], [L.find('ללב'), 'pop'], [L.find('ולעיניים'), 'pop']], draw(ctx, lt, t, L) {
  const ta = L.find('טאורין'), he = L.find('ללב'), ey = L.find('ולעיניים');
  const cam = angleCam(pushCam(t, lt, { y: 920, z: 1, push: .03 }), lt, [[0, 'wide'], [ta - .05, 'close'], [ey - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1240 });
  applyCam(ctx, cam, 1);
  const kh = easeOut(inv(.05, .4, lt)); if (kh > 0) { ctx.save(); ctx.globalAlpha = kh; text(ctx, 'טיפ קטן', 540, 400, 54, { font: FONT.body, fill: PAL.ink }); rrect(ctx, 540 - 110 * kh, 440, 220 * kh, 6, 3); fill(ctx, PAL.tang); ctx.restore(); }
  const kt = pop(lt, ta - .1, .5); if (kt > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(kt, kt); text(ctx, 'טאורין', 0, 0, 250, { font: FONT.poster, fill: PAL.forest }); ctx.restore(); }
  const kl = pop(lt, he - .1); lineHeart(ctx, 260, 860, kl * (1 + .05 * Math.sin(lt * 9)), PAL.tang); if (kl > 0) text(ctx, 'לב', 260, 970, 92, { font: FONT.hand, fill: PAL.ink });
  const ke = pop(lt, ey - .1); lineEye(ctx, 820, 860, ke, PAL.leaf); if (ke > 0) text(ctx, 'עיניים', 820, 970, 92, { font: FONT.hand, fill: PAL.ink });
  drawCat(ctx, { x: 540, y: 1250, s: 330, tail: t * 3, tailAmp: .45, squash: beat(lt, [ta, he], .6), bob: hop(lt, [ey + .05]) * 34,
    headTilt: lt > he ? Math.sin(lt * 3) * .1 : 0, pawUp: lt > ta && lt < he ? .7 : 0, pawPoint: .3,
    face: { eyes: lt > ey ? 'wide' : (lt > ta ? 'open' : 'half'), mouth: lt > ey ? 'grin' : (lt > ta ? 'o' : 'smile'), look: lt > he ? [.6, -.6] : [0, -.5], brow: lt > ta && lt < he ? .5 : 0 } });
} });

// 5 · the invitation: the store name set in ink, the address as a quiet line, a pin drops on Netanya
SHOT(5, { tr: 'cut', cues: L => [[L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const at = L.find('מטטה'), nt = L.find('נתניה'), st = L.find('ויצמן');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'low']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  const kl = pop(lt, at - .25, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 132, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'חנות החיות · ויצמן 24', 540, 740, 54, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const drop = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { shadow(ctx, 800, 1235, 60, .2); mapPin(ctx, 800, 1170 + drop, 1.1, PAL.tang); }
  note(ctx, 'נתניה', 800, 900, 800, 1040, inv(nt + .05, nt + .4, lt), { col: PAL.tang, dy: 46, bend: 0 });
  const run = easeOut(inv(0, nt, lt));
  drawCatSide(ctx, { x: lerp(-120, 360, run), y: 1240 - hop(lt, [nt + .05]) * 70, s: 320, walking: run < 1, walk: lt * 14, face: { eyes: 'happy', mouth: 'grin', look: [.8, 0] } });
} });

END({ bridge: 'בשר במקום סוכר. הוא יבין.', lines: ['בלו פנתר · טונה וטאורין', 'חטיפים ומזון לחתולים בנתניה'] });

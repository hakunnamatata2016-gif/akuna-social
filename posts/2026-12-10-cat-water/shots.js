// ============================================================
//  "Your cat barely drinks?"  ·  store ad (פרסומת לחנות)  ·  look: EDITORIAL
//  One world (paper wall + kraft table). One dark beat (the "but": wet pate is ~75% water).
//  Matata is always drawn front-facing (drawCat). The real product (Premio Super Gold chicken pate, from the
//  store's site) lands big on the tip. No price (site unreachable in this run). Hanukkah: 7th candle tonight.
//  lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: 'מהמדף שלנו', look: 'editorial' });
MEDIA({ food: 'media/food.jpg' });

const WALL = '#F6EBDD', WALL_LO = '#EEDCC6', TABLE = '#D9B98C', TABLE_FRONT = '#B8915F';
const SAND = '#F1D3A1', SAND_DK = '#DDB277', SAND_LO = '#C99A5E';
const WATER = '#4DB8E8', WATER_DK = '#1A9FD9', GLASS = 'rgba(255,255,255,.55)';
const KIBBLE = '#A8642A', KIBBLE_DK = '#7E4719', BRASS = '#C9A24A', BRASS_DK = '#9C7A2E', FLAME = '#FFC83D', FLAME_IN = '#FFF3C4';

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
// the desert: warm sky, a low sun, two dune layers (parallax)
function desert(ctx, cam, t) {
  applyCam(ctx, cam, .25);
  const g = ctx.createLinearGradient(0, -200, 0, 1200); g.addColorStop(0, '#FBE7C4'); g.addColorStop(1, '#F6C98A');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2700);
  circle(ctx, 760, 560, 120); fill(ctx, '#FFD66B'); circle(ctx, 760, 560, 170); fill(ctx, 'rgba(255,214,107,.25)');
  applyCam(ctx, cam, .6);
  ctx.beginPath(); ctx.moveTo(-500, 1100); ctx.bezierCurveTo(-100, 900, 300, 1020, 560, 960); ctx.bezierCurveTo(820, 900, 1100, 990, 1600, 940); ctx.lineTo(1600, 2400); ctx.lineTo(-500, 2400); fill(ctx, SAND_DK);
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.moveTo(-600, 1210); ctx.bezierCurveTo(-200, 1120, 300, 1170, 600, 1150); ctx.bezierCurveTo(900, 1130, 1200, 1180, 1700, 1160); ctx.lineTo(1700, 2400); ctx.lineTo(-600, 2400); fill(ctx, SAND);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-100 + i * 300, 1260 + i * 14); ctx.quadraticCurveTo(20 + i * 300, 1240 + i * 14, 140 + i * 300, 1262 + i * 14); stroke(ctx, SAND_LO, 5); }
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
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink }); ctx.restore();
}
// a water bowl (ceramic, white rim) with a gently rippling surface; `full` 0..1
function waterBowl(ctx, x, y, s, t, full = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 4, 170, .2);
  ctx.beginPath(); ctx.moveTo(-170, -96); ctx.quadraticCurveTo(-150, 0, 0, 0); ctx.quadraticCurveTo(150, 0, 170, -96); ctx.closePath(); fill(ctx, PAL.forest);
  ellipse(ctx, 0, -96, 170, 34); fill(ctx, '#FFFFFF');
  ellipse(ctx, 0, -92, 146, 26); fill(ctx, WATER_DK);
  ellipse(ctx, 0, -94, 140 * full, 22 * full); fill(ctx, WATER);
  for (let i = 0; i < 2; i++) { const p = ((t * .5) + i / 2) % 1; ctx.globalAlpha = (1 - p) * .7; ellipse(ctx, 20, -94, 30 + p * 100, 6 + p * 16); stroke(ctx, 'rgba(255,255,255,.8)', 3); ctx.globalAlpha = 1; }
  ctx.restore();
}
function kibbleBowl(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 4, 150, .2);
  for (let i = 0; i < 16; i++) { const R = rng(i + 7); ellipse(ctx, (R() - .5) * 220, -96 - R() * 40, 18, 13); fill(ctx, i % 3 ? KIBBLE : KIBBLE_DK); }
  ctx.beginPath(); ctx.moveTo(-150, -86); ctx.quadraticCurveTo(-130, 0, 0, 0); ctx.quadraticCurveTo(130, 0, 150, -86); ctx.closePath(); fill(ctx, PAL.tang);
  ellipse(ctx, 0, -86, 150, 18); stroke(ctx, '#FFFFFF', 8);
  ctx.restore();
}
// a tall measuring glass: k = how full (0..1), with tick marks; the water level wobbles
function gauge(ctx, x, y, w, h, k, t, o = {}) {
  ctx.save(); ctx.translate(x, y);
  shadow(ctx, 0, 6, w * .7, .18);
  rrect(ctx, -w / 2, -h, w, h, 26); fill(ctx, o.bg || 'rgba(255,255,255,.7)');
  ctx.save(); rrect(ctx, -w / 2, -h, w, h, 26); ctx.clip();
  const lvl = -h * k, wob = 6 * Math.sin(t * 5);
  ctx.beginPath(); ctx.moveTo(-w / 2, lvl + wob); ctx.quadraticCurveTo(0, lvl - wob * 1.4, w / 2, lvl + wob); ctx.lineTo(w / 2, 0); ctx.lineTo(-w / 2, 0); fill(ctx, WATER);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-w / 2 + 18, -h, 18, h);
  ctx.restore();
  for (let i = 1; i < 10; i++) line(ctx, w / 2 - 34, -h * i / 10, w / 2 - 8, -h * i / 10, 4, o.tick || 'rgba(22,38,28,.35)');
  rrect(ctx, -w / 2, -h, w, h, 26); stroke(ctx, o.rim || 'rgba(22,38,28,.5)', 6);
  ctx.restore();
}
function menorah(ctx, x, y, s, t, lit = 7, glow = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 0, 150, .25);
  rrect(ctx, -70, -30, 140, 30, 10); fill(ctx, BRASS_DK);
  rrect(ctx, -12, -260, 24, 240, 8); fill(ctx, BRASS);
  rrect(ctx, -250, -270, 500, 22, 11); fill(ctx, BRASS);
  const xs = [-230, -170, -110, -50, 50, 110, 170, 230];
  const cand = (cx, cy, on, i) => {
    rrect(ctx, cx - 11, cy - 90, 22, 90, 6); fill(ctx, i % 2 ? '#EAF2FF' : '#FFE6A8');
    if (!on) return;
    const f = 1 + .12 * Math.sin(t * 17 + i * 1.7) + .06 * Math.sin(t * 31 + i);
    if (glow > 0) { const g = ctx.createRadialGradient(cx, cy - 118, 2, cx, cy - 118, 110); g.addColorStop(0, `rgba(255,200,61,${.4 * glow})`); g.addColorStop(1, 'rgba(255,200,61,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 110, cy - 228, 220, 220); }
    ctx.save(); ctx.translate(cx, cy - 98); ctx.scale(1, f);
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.bezierCurveTo(16, -18, 16, 2, 0, 4); ctx.bezierCurveTo(-16, 2, -16, -18, 0, -42); fill(ctx, FLAME);
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(7, -10, 7, 0, 0, 2); ctx.bezierCurveTo(-7, 0, -7, -10, 0, -22); fill(ctx, FLAME_IN);
    ctx.restore();
  };
  for (let i = 0; i < 8; i++) cand(xs[i], -270, i >= 8 - lit, i);
  rrect(ctx, -26, -300, 52, 30, 8); fill(ctx, BRASS);
  cand(0, -300, true, 9);
  ctx.restore();
}
// a percentage set in Fredoka (not Karantina: mirrored digits, see gotchas 2026-12-08)
function pct(ctx, n, x, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const s = (o.size || 1) * (.6 + .4 * backOut(clamp(k))); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -.04); ctx.globalAlpha = clamp(k * 2);
  text(ctx, n + '%', 0, 0, 190, { font: FONT.display, fill: o.col || PAL.ink, dir: 'ltr' });
  ctx.restore();
}

// 0 · HOOK — frame 0: a full water bowl, Matata sitting next to it with his back half-turned, nose up. The question on screen.
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.1, 'tick', .6], [L.find('שותה') - .1, 'whoosh', .5], [L.find('שותה'), 'pop'], [L.find('שותה') + .1, 'boing', .6]], draw(ctx, lt, t, L) {
  const sh = L.find('שותה');
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [sh - .05, 'close']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  waterBowl(ctx, 720, 1190, 1.05, t);
  // Matata turns his head away from the bowl on "שותה", unimpressed
  const snub = lt > sh;
  drawCat(ctx, { x: 330, y: 1200, s: 470, tail: t * 2, tailAmp: .3, bob: hop(lt, [sh]) * 34, squash: beat(lt, [sh], .6),
    headTilt: snub ? -.2 : .1 + .04 * Math.sin(lt * 4),
    face: { eyes: snub ? 'half' : 'open', look: snub ? [-.9, -.5] : [.9, .4], mouth: snub ? 'smug' : 'flat', brow: snub ? .3 : 0 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kb = 1 + .05 * hop(lt, [sh]);
  ctx.save(); ctx.translate(540, 410); text(ctx, 'החתול שלכם', 0, 0, 104, { fill: PAL.ink }); ctx.restore();
  ctx.save(); ctx.translate(540, 545); ctx.scale(kb, kb); text(ctx, 'כמעט לא שותה?', 0, 0, 124, { fill: PAL.tang }); ctx.restore();
  note(ctx, 'הקערה מלאה מהבוקר', 790, 860, 740, 1070, inv(.5, 1.1, lt), { size: 70, col: PAL.forest, bend: -60 });
} });

// 1 · the desert: the wall dissolves into dunes and a low sun; Matata squints in the heat. "מים? מהטרף."
SHOT(1, { tr: 'whip', cues: L => [[L.find('בגנים'), 'pop'], [L.find('מדבר') - .1, 'whoosh', .6], [L.find('מדבר'), 'impact', .7], [L.find('מהטרף'), 'tick']], draw(ctx, lt, t, L) {
  const gn = L.find('בגנים'), md = L.find('מדבר'), tr = L.find('מהטרף');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03 }), lt, [[0, 'wide'], [md - .05, 'low'], [tr - .05, 'dutch']]);
  desert(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // heat shimmer lines
  for (let i = 0; i < 3; i++) { const p = ((lt * .8) + i / 3) % 1; ctx.globalAlpha = (1 - p) * .5; ctx.beginPath(); ctx.moveTo(620 + i * 90, 1100 - p * 160); ctx.bezierCurveTo(640 + i * 90, 1080 - p * 160, 600 + i * 90, 1060 - p * 160, 620 + i * 90, 1040 - p * 160); stroke(ctx, '#E39B4B', 5); ctx.globalAlpha = 1; }
  const hot = lt > md;
  drawCat(ctx, { x: 420, y: 1230, s: 420, tail: t * 2.5, tailAmp: .35, bob: hop(lt, [gn, md]) * 32, squash: beat(lt, [gn, md], .6),
    headTilt: hot ? .14 : -.06, pawUp: lt > tr ? .7 : 0, pawPoint: .6,
    face: { eyes: hot ? 'half' : 'wide', look: [.6, -.5], mouth: lt > tr ? 'grin' : (hot ? 'o' : 'smile'), brow: hot ? .4 : .2 } });
  headline(ctx, 'אבות אבותיו', 400, inv(gn - .1, gn + .3, lt), { size: 72, font: FONT.body, col: PAL.forest });
  headline(ctx, 'חיו במדבר', 520, inv(md - .2, md + .2, lt), { size: 128 });
  note(ctx, 'מים? מהטרף.', 760, 760, 0, 0, inv(tr - .1, tr + .3, lt), { noLine: true, size: 80, col: PAL.tang });
} });

// 2 · dry food: a kibble bowl, a measuring glass fills to a 10% sliver; Matata peers in, unconvinced
SHOT(2, { tr: 'whip', cues: L => [[L.find('יבש'), 'pop'], [L.find('10%') - .05, 'tick'], [L.find('10%'), 'impact', .7]], draw(ctx, lt, t, L) {
  const yb = L.find('יבש'), ten = L.find('10%');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03 }), lt, [[0, 'wide'], [ten - .05, 'dutch']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  kibbleBowl(ctx, 300, 1190, 1.1 * pop(lt, yb - .25, .45));
  const k = .1 * easeOut(inv(ten - .3, ten + .2, lt));
  gauge(ctx, 760, 1180, 230, 520, k, t);
  drawCat(ctx, { x: 520, y: 1240, s: 300, tail: t * 1.5, bob: hop(lt, [yb]) * 26, squash: beat(lt, [yb, ten], .6),
    headTilt: lt > ten ? -.16 : .1,
    face: { eyes: lt > ten ? 'half' : 'open', look: [.8, -.6], mouth: lt > ten ? 'flat' : 'smile', brow: lt > ten ? .5 : 0 } });
  headline(ctx, 'אוכל יבש', 420, inv(yb - .2, yb + .2, lt), { size: 120 });
  pct(ctx, 10, 760, 560, inv(ten - .05, ten + .3, lt), { col: PAL.tang });
  note(ctx, 'מים', 520, 700, 0, 0, inv(ten + .2, ten + .6, lt), { noLine: true, size: 72, col: PAL.forest });
} });

// 3 · THE BUT (dark beat): lights down, the glass surges to 75%; Matata's eyes go wide
SHOT(3, { but: true, dark: true, cues: L => [[L.find('אבל'), 'impact', .6], [L.find('רטוב'), 'whoosh', .6], [L.find('75%'), 'impact', .9], [L.find('75%') + .15, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const ab = L.find('אבל'), rt = L.find('רטוב'), sv = L.find('75%');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.02, push: .03, shake: 2 }), lt, [[0, 'wide'], [sv - .05, 'close']]);
  const s = hit(lt, sv, 12); cam.x += s[0]; cam.y += s[1];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10261A'; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#1B3A27'; ctx.fillRect(-600, 1180, 2280, 1200);
  const g = ctx.createRadialGradient(700, 900, 20, 700, 900, 520); g.addColorStop(0, 'rgba(77,184,232,.28)'); g.addColorStop(1, 'rgba(77,184,232,0)'); ctx.fillStyle = g; ctx.fillRect(100, 300, 1200, 1200);
  const k = lerp(.1, .75, elastic(clamp(inv(sv - .35, sv + .35, lt))));
  gauge(ctx, 720, 1180, 260, 600, k, t, { bg: 'rgba(255,255,255,.12)', rim: 'rgba(255,255,255,.55)', tick: 'rgba(255,255,255,.4)' });
  const wow = lt > sv;
  drawCat(ctx, { x: 300, y: 1240, s: 330, tail: t * (wow ? 5 : 2), tailAmp: wow ? .6 : .3, bob: hop(lt, [ab, sv + .02], .5) * 44, squash: beat(lt, [ab, sv], .7),
    headTilt: wow ? .1 : -.08,
    face: { eyes: wow ? 'wide' : 'open', look: [.9, -.4], mouth: wow ? 'o' : 'flat', brow: wow ? .7 : .2 } });
  headline(ctx, 'פטה רטוב', 420, inv(rt - .2, rt + .2, lt), { size: 124, col: PAL.cream });
  pct(ctx, 75, 720, 620, inv(sv - .05, sv + .3, lt), { col: PAL.sun, size: 1.1 });
} });

// 4 · the tip: the real product from the store's site, big and framed; Matata licks his lips, hops twice
SHOT(4, { cues: L => [[L.find('פטה'), 'whoosh', .6], [L.find('פרמיו'), 'pop'], [L.find('מהמדף'), 'tick'], [L.find('קערה'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const pt = L.find('פטה'), pr = L.find('פרמיו'), sh = L.find('מהמדף'), kr = L.find('קערה');
  const cam = angleCam(pushCam(t, lt, { y: 930, z: 1, push: .03 }), lt, [[0, 'wide'], [pr - .05, 'dutch'], [kr - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1220 });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, pt - .15, .5);
  if (kp > 0) { ctx.save(); ctx.translate(600, 860 + (1 - kp) * 80); ctx.scale(.9 + .1 * kp, .9 + .1 * kp); photo(ctx, IMG.food, 0, 0, 560, 560, { frame: 20, r: 6, rot: .015, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); }
  // the water bowl slides out of frame on "קערה"
  const out = easeIn(inv(kr - .1, kr + .5, lt));
  if (out < 1) waterBowl(ctx, 900 + out * 500, 1250, .55, t);
  const yum = lt > sh;
  drawCat(ctx, { x: 215, y: 1240, s: 300, tail: t * 4, tailAmp: .55, bob: hop(lt, [pr + .05, kr + .05]) * 50, squash: beat(lt, [pr, kr], .6),
    pawUp: lt > pr && lt < kr ? .8 : 0, pawPoint: .5, headTilt: yum ? .12 * Math.sin(lt * 5) : .06,
    face: { eyes: yum ? 'happy' : (lt > pr ? 'wide' : 'open'), mouth: yum ? 'grin' : (lt > pr ? 'o' : 'smile'), look: [.8, -.3], blush: yum } });
  if (lt > kr) for (let i = 0; i < 5; i++) { const R = rng(i + 31), ph = (lt * 1.2 + R()) % 1; ctx.globalAlpha = 1 - ph; sparkle(ctx, 160 + R() * 260, 920 - ph * 200, 18 + R() * 12, 1); ctx.globalAlpha = 1; }
  headline(ctx, 'פטה עוף של פרמיו', 400, inv(pr - .3, pr + .1, lt), { size: 104 });
  note(ctx, '85 גרם, לחתול בוגר', 600, 505, 0, 0, inv(sh - .1, sh + .3, lt), { noLine: true, size: 58, col: PAL.forest });
} });

// 5 · the store: name in ink, address quietly, a pin drops on Netanya; tonight's menorah (7th candle) glows behind Matata
SHOT(5, { tr: 'cut', cues: L => [[L.find('מחכים'), 'whoosh', .6], [L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const kp = L.find('מחכים'), hc = L.find('חנות'), at = L.find('מטטה'), st = L.find('בוויצמן'), nt = L.find('נתניה');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  menorah(ctx, 720, 1170, .55, t, 7, .7);
  waterBowl(ctx, 930, 1250, .42, t);
  const kl = pop(lt, at - .3, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 560); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 128, { fill: PAL.forest }); ctx.restore(); }
  const kh = easeOut(inv(hc - .1, hc + .3, lt)); if (kh > 0) { ctx.save(); ctx.globalAlpha = kh; text(ctx, 'חנות החיות', 540, 420, 64, { font: FONT.body, fill: PAL.tang }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 520, 690, 64, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { mapPin(ctx, 800, 712 + dropY, .5, PAL.tang); }
  drawCat(ctx, { x: 250, y: 1240, s: 330, tail: t * 3.5, tailAmp: .5, bob: hop(lt, [kp + .05, nt + .05]) * 60, squash: beat(lt, [at, nt], .6),
    pawUp: lt > at && lt < nt ? .9 : 0, pawPoint: .5, headTilt: Math.sin(lt * 3) * .08,
    face: { eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', look: [.8, -.4] } });
} });

END({ bridge: 'הקערה יכולה לנוח.', lines: ['מזון רטוב ויבש לחתולים', '15 שנה בנתניה'] });

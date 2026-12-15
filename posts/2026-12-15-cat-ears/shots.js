// ============================================================
//  "How does he hear the bag?"  ·  concept: הידעתם? (trivia)  ·  look: EDITORIAL
//  One world (paper wall + kraft table). One dark beat (the "but": he learned the bag means tuna).
//  The real product (Blue Panther tuna & taurine sticks, catalog photo from the store's CDN) is on screen
//  from frame 0 and lands big on the tip (treats near the carrier, then inside). No price (site unreachable).
//  lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: 'הידעתם?', look: 'editorial' });
MEDIA({ treat: 'media/treat.jpg' });

const easeInOut = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const WALL = '#F6EBDD', WALL_LO = '#EEDCC6', TABLE = '#D9B98C', TABLE_FRONT = '#B8915F';
const CUSHION = '#2F8F6B', CUSHION_DK = '#22704F', CARRIER = '#1A9FD9', CARRIER_DK = '#127BAA';

function studio(ctx, cam, t, o = {}) {
  const ty = o.table ?? 1180;
  applyCam(ctx, cam, .35);
  ctx.fillStyle = o.wall || WALL; ctx.fillRect(-400, -400, 1880, 2700);
  const g = ctx.createRadialGradient(860, 160, 60, 760, 420, 1300); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2700);
  const g2 = ctx.createLinearGradient(0, ty - 420, 0, ty); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, WALL_LO);
  ctx.fillStyle = g2; ctx.fillRect(-400, ty - 420, 1880, 420);
  if (o.door) {   // a doorway between two rooms
    ctx.fillStyle = '#E2CCB0'; ctx.fillRect(o.door - 70, ty - 900, 140, 900);
    ctx.fillStyle = '#D3B894'; ctx.fillRect(o.door - 70, ty - 900, 18, 900); ctx.fillRect(o.door + 52, ty - 900, 18, 900);
  }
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
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink }); ctx.restore();
}
// sound: arcs that travel out from (x,y) toward dir (1 = right, -1 = left); k = loudness 0..1
function rustle(ctx, x, y, t, k, o = {}) {
  if (k <= 0) return; const dir = o.dir ?? 1, col = o.col || PAL.tang, n = o.n ?? 4, reach = o.reach ?? 260;
  for (let i = 0; i < n; i++) {
    const p = ((t * (o.speed ?? 1.4)) + i / n) % 1;
    ctx.save(); ctx.globalAlpha = (1 - p) * k;
    ctx.beginPath(); ctx.arc(x, y, 40 + p * reach, dir > 0 ? -.6 : Math.PI - .6, dir > 0 ? .6 : Math.PI + .6); stroke(ctx, col, 9 - p * 4);
    ctx.restore();
  }
}
function cushion(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 6, 220, .2);
  ellipse(ctx, 0, -30, 230, 56); fill(ctx, CUSHION_DK);
  ellipse(ctx, 0, -44, 214, 46); fill(ctx, CUSHION);
  ellipse(ctx, -60, -56, 70, 12); fill(ctx, 'rgba(255,255,255,.12)');
  ctx.restore();
}
// "Z z" while asleep
function zzz(ctx, x, y, t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 3; i++) { const p = ((t * .6) + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * k; text(ctx, 'z', x + p * 60 + i * 6, y - p * 140, 44 + i * 14, { font: FONT.display, fill: PAL.forest, dir: 'ltr' }); ctx.restore(); }
}
// a front-facing pet carrier; door: 0 closed grille .. 1 open
function carrier(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 4, 240, .22);
  rrect(ctx, -240, -330, 480, 330, 56); fill(ctx, CARRIER);
  rrect(ctx, -240, -330, 480, 70, 34); fill(ctx, 'rgba(255,255,255,.14)');
  rrect(ctx, -70, -390, 140, 40, 20); stroke(ctx, CARRIER_DK, 18);      // handle
  rrect(ctx, -160, -270, 320, 236, 36); fill(ctx, '#1E3229');             // doorway (dark inside)
  ctx.save(); rrect(ctx, -160, -270, 320, 236, 36); ctx.clip();
  if (o.inside) o.inside(ctx);
  ctx.restore();
  const op = o.open ?? 0;
  if (op < 1) { ctx.save(); ctx.globalAlpha = 1 - op; for (let i = -3; i <= 3; i++) line(ctx, i * 44, -262, i * 44, -42, 7, '#DDE6EA'); line(ctx, -156, -150, 156, -150, 7, '#DDE6EA'); ctx.restore(); }
  for (const sx of [-1, 1]) { circle(ctx, sx * 200, -170, 12); fill(ctx, CARRIER_DK); }
  ctx.restore();
}
// a small tuna stick (the treat itself)
function stick(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 0, 6, 46, .2);
  rrect(ctx, -54, -14, 108, 28, 14); fill(ctx, '#C9764A');
  for (let i = -2; i <= 2; i++) line(ctx, i * 20, -10, i * 20 + 6, 10, 3, '#A65A33');
  ctx.restore();
}

// 0 · HOOK — frame 0: the real treat pack on the left, Matata asleep on a cushion; the question on screen.
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.1, 'tick', .6], [L.find('השקית') - .1, 'whoosh', .5], [L.find('השקית'), 'pop'], [L.find('השקית') + .1, 'boing', .6]], draw(ctx, lt, t, L) {
  const sq = L.find('השקית'), up = lt > sq;
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [sq - .05, 'close']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(300, 900 + 6 * Math.sin(t * 18) * (lt < sq + .6 ? 1 : 0)); photo(ctx, IMG.treat, 0, 0, 330, 330, { frame: 16, r: 6, rot: -.05, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore();
  rustle(ctx, 470, 860, t, 1, { dir: 1, reach: 200 });
  cushion(ctx, 740, 1215, 1);
  drawCat(ctx, { x: 740, y: 1190, s: 360, tail: t * (up ? 5 : 1), tailAmp: up ? .5 : .15, bob: hop(lt, [sq]) * 50, squash: up ? beat(lt, [sq], .8) : .06 * Math.sin(t * 2.4),
    earL: up ? -.25 : .35, earR: up ? .25 : -.35, headTilt: up ? -.12 : .28,
    face: { eyes: up ? 'wide' : 'open', blink: up ? 0 : 1, look: up ? [-.9, -.2] : [0, 0], mouth: up ? 'o' : 'flat', brow: up ? .6 : 0 } });
  zzz(ctx, 830, 820, t, up ? 0 : 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kb = 1 + .06 * hop(lt, [sq]);
  ctx.save(); ctx.translate(540, 360); text(ctx, 'איך הוא שומע', 0, 0, 108, { fill: PAL.ink }); ctx.restore();
  ctx.save(); ctx.translate(540, 500); ctx.scale(kb, kb); text(ctx, 'את השקית?', 0, 0, 136, { fill: PAL.tang }); ctx.restore();
  note(ctx, 'חטיף טונה לחתול', 300, 655, 0, 0, 1, { noLine: true, size: 60, col: PAL.forest });
} });

// 1 · two rooms: he's asleep on the far side of the doorway; one rustle and he zips over, landing on "פה"
SHOT(1, { tr: 'whip', cues: L => [[L.find('ישן'), 'tick', .5], [L.find('רשרוש') - .05, 'whoosh', .4], [L.find('רשרוש'), 'boing', .7], [L.find('פה') - .3, 'whoosh', .8], [L.find('פה'), 'impact', .7]], draw(ctx, lt, t, L) {
  const rs = L.find('רשרוש'), po = L.find('פה');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03 }), lt, [[0, 'wide'], [rs - .05, 'low'], [po - .05, 'dutch']]);
  studio(ctx, cam, t, { door: 560 });
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(270, 860); photo(ctx, IMG.treat, 0, 0, 230, 230, { frame: 14, r: 6, rot: .04, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore();
  const loud = lt > rs - .1 ? 1 : 0;
  rustle(ctx, 360, 840, t, loud, { dir: 1, reach: 520, n: 5, speed: 1.8 });
  const run = easeInOut(inv(rs + .35, po - .05, lt)), x = lerp(820, 480, run);
  if (run < 1) cushion(ctx, 820, 1215, .8);
  if (run > 0 && run < 1) for (let i = 0; i < 4; i++) line(ctx, x + 120 + i * 40, 1010 + i * 40, x + 240 + i * 60, 1010 + i * 40, 8, 'rgba(22,38,28,.25)');
  const awake = lt > rs, landed = lt > po;
  drawCat(ctx, { x, y: run > 0 ? 1220 : 1190, s: 340, flip: false, tail: t * (awake ? 6 : 1), tailAmp: awake ? .6 : .15, bob: hop(lt, [rs, po]) * 60, squash: beat(lt, [rs, po], .7) + (run > 0 && run < 1 ? -.15 : 0),
    earL: awake ? -.3 : .35, earR: awake ? .3 : -.35, headTilt: landed ? .14 * Math.sin(lt * 6) : (awake ? -.1 : .28),
    face: { eyes: landed ? 'happy' : (awake ? 'wide' : 'open'), blink: awake ? 0 : 1, look: [-.9, -.3], mouth: landed ? 'grin' : (awake ? 'o' : 'flat'), brow: awake ? .5 : 0 } });
  zzz(ctx, 900, 830, t, awake ? 0 : 1);
  note(ctx, 'החדר השני', 820, 600, 0, 0, inv(.1, .6, lt), { noLine: true, size: 70, col: PAL.forest });
} });

// 2 · the hearing gap: two bars (us vs cat), the cat's bar runs almost 3× longer; his ears swivel like antennas
SHOT(2, { tr: 'whip', cues: L => [[L.find('שומע'), 'tick'], [L.find('גבוהים'), 'whoosh', .5], [L.find('3') - .05, 'pop'], [L.find('3'), 'impact', .8], [L.find('מאיתנו'), 'tick']], draw(ctx, lt, t, L) {
  const sm = L.find('שומע'), gb = L.find('גבוהים'), th = L.find('3');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03 }), lt, [[0, 'wide'], [th - .05, 'dutch']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // bars grow right-to-left (Hebrew reading direction)
  const R0 = 920, full = 740;
  const kU = easeOut(inv(gb - .2, gb + .3, lt)), kC = elastic(clamp(inv(gb + .1, th + .1, lt)));
  text(ctx, 'אנחנו', R0, 440, 56, { font: FONT.body, fill: PAL.ink, align: 'right' });
  rrect(ctx, R0 - full * .36 * kU, 475, Math.max(1, full * .36 * kU), 56, 28); fill(ctx, '#9AA7A0');
  text(ctx, 'חתול', R0, 590, 56, { font: FONT.body, fill: PAL.ink, align: 'right' });
  rrect(ctx, R0 - full * kC, 625, Math.max(1, full * kC), 56, 28); fill(ctx, PAL.tang);
  const kx = inv(th - .05, th + .3, lt);
  if (kx > 0) { ctx.save(); ctx.translate(390, 800); const s = .6 + .4 * backOut(clamp(kx)); ctx.scale(s, s); ctx.rotate(-.05); ctx.globalAlpha = clamp(kx * 2); text(ctx, 'כמעט פי 3', 0, 0, 110, { font: FONT.display, fill: PAL.forest }); ctx.restore(); }
  const sw = Math.sin(lt * 7);
  drawCat(ctx, { x: 790, y: 1230, s: 290, tail: t * 3, tailAmp: .4, bob: hop(lt, [sm, th]) * 36, squash: beat(lt, [gb, th], .6),
    earL: .45 * sw, earR: -.45 * Math.sin(lt * 7 + 1.4), headTilt: .12 * Math.sin(lt * 3),
    face: { eyes: lt > th ? 'wide' : 'open', look: [-.4, -.7], mouth: lt > th ? 'smug' : 'smile', brow: lt > th ? .4 : .1 } });
} });

// 3 · THE BUT (dark beat): it isn't the ear. He learned the bag = tuna. Pack, "=", tuna can.
SHOT(3, { but: true, dark: true, cues: L => [[L.find('אבל'), 'impact', .6], [L.find('למד'), 'pop'], [L.find('ששקית'), 'tick'], [L.find('טונה') - .05, 'whoosh', .5], [L.find('טונה'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const ab = L.find('אבל'), lm = L.find('למד'), sq = L.find('ששקית'), tn = L.find('טונה');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.02, push: .03, shake: 2 }), lt, [[0, 'wide'], [lm - .05, 'close'], [tn - .05, 'wide']]);
  const s = hit(lt, tn, 10); cam.x += s[0]; cam.y += s[1];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10261A'; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#1B3A27'; ctx.fillRect(-600, 1180, 2280, 1200);
  const g = ctx.createRadialGradient(540, 640, 20, 540, 640, 560); g.addColorStop(0, 'rgba(255,200,61,.18)'); g.addColorStop(1, 'rgba(255,200,61,0)'); ctx.fillStyle = g; ctx.fillRect(-100, 0, 1300, 1300);
  const kp = pop(lt, sq - .2, .45);
  if (kp > 0) { ctx.save(); ctx.translate(770, 640); ctx.scale(kp, kp); photo(ctx, IMG.treat, 0, 0, 280, 280, { frame: 12, r: 6, rot: .04, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); rustle(ctx, 610, 620, t, kp, { dir: -1, reach: 90, col: PAL.sun, n: 3 }); }
  const ke = inv(sq + .1, sq + .4, lt);
  if (ke > 0) { ctx.save(); ctx.globalAlpha = clamp(ke * 2); text(ctx, '=', 520, 650, 150, { font: FONT.display, fill: PAL.sun, dir: 'ltr' }); ctx.restore(); }
  const kt = pop(lt, tn - .15, .45);
  if (kt > 0) { tunaCan(ctx, 270, 720, .95 * kt); if (lt > tn) for (let i = 0; i < 4; i++) { const R = rng(i + 3), ph = (lt * 1.3 + R()) % 1; ctx.globalAlpha = 1 - ph; sparkle(ctx, 170 + R() * 220, 600 - ph * 160, 16 + R() * 10, 1); ctx.globalAlpha = 1; } }
  const ah = lt > lm;
  drawCat(ctx, { x: 540, y: 1240, s: 320, tail: t * (lt > tn ? 6 : 2), tailAmp: lt > tn ? .6 : .3, bob: hop(lt, [lm, tn]) * 30, squash: beat(lt, [ab, lm, tn], .5),
    earL: lt > tn ? -.2 : 0, earR: lt > tn ? .2 : 0, headTilt: ah ? .16 : -.08, pawUp: lt > lm && lt < tn ? .7 : 0, pawPoint: .5,
    face: { eyes: lt > tn ? 'happy' : (ah ? 'wide' : 'half'), look: [0, -.8], mouth: lt > tn ? 'grin' : (ah ? 'smug' : 'flat'), brow: ah ? .5 : .2 } });
} });

// 4 · THE TIP: the real pack big and framed; a stick goes near the carrier, then inside; Matata follows it in
SHOT(4, { cues: L => [[L.find('בלו') - .1, 'whoosh', .6], [L.find('פנתר'), 'pop'], [L.find('ליד'), 'tick'], [L.find('בפנים'), 'pop', .8], [L.find('קלה'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const bp = L.find('בלו'), ld = L.find('ליד'), bf = L.find('בפנים'), kl = L.find('קלה');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .03 }), lt, [[0, 'wide'], [ld - .05, 'low'], [bf - .05, 'dutch'], [kl - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1220 });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, bp - .2, .5);
  if (kp > 0) { ctx.save(); ctx.translate(330, 630 + (1 - kp) * 80); ctx.scale(.9 + .1 * kp, .9 + .1 * kp); photo(ctx, IMG.treat, 0, 0, 420, 420, { frame: 20, r: 6, rot: -.03, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); }
  // where the stick is: near the carrier on "ליד", inside on "בפנים"
  const sNear = easeOut(inv(ld - .25, ld + .1, lt)), sIn = easeInOut(inv(bf - .3, bf + .05, lt));
  const go = easeInOut(inv(bf + .2, kl - .1, lt));
  carrier(ctx, 690, 1230, .9, { open: 1, inside: c => {
    if (sIn > 0) stick(c, lerp(-300, 0, sIn), -60, 1, .1);
    if (go > .55) drawCat(c, { x: 0, y: -10, s: 210, tail: t * 4, tailAmp: .5, bob: hop(lt, [kl]) * 20, face: { eyes: 'happy', mouth: 'grin', look: [0, 0], blush: true } });
  } });
  if (sNear > 0 && sIn <= 0) stick(ctx, 420, 1205 - (1 - sNear) * 160, .9, -.1);
  if (go <= .55) {
    const cx = lerp(200, 440, go / .55);
    drawCat(ctx, { x: cx, y: 1240, s: 300, tail: t * 4, tailAmp: .55, bob: hop(lt, [bp + .3, ld + .05, bf + .05]) * 44, squash: beat(lt, [L.find('פנתר'), bf], .6),
      headTilt: lt > ld ? .14 : .05 * Math.sin(lt * 4), earL: lt > ld ? -.2 : 0, earR: lt > ld ? .2 : 0,
      face: { eyes: lt > bf ? 'wide' : (lt > ld ? 'happy' : 'open'), look: [-.9, .3], mouth: lt > ld ? 'grin' : 'smile', blush: lt > ld } });
  }
  note(ctx, 'קודם ליד', 330, 1010, 0, 0, inv(ld - .1, ld + .4, lt), { noLine: true, size: 66, col: PAL.forest });
  note(ctx, 'אחר כך בפנים', 760, 790, 0, 0, inv(bf - .1, bf + .4, lt), { noLine: true, size: 66, col: PAL.tang });
  if (lt > kl) for (let i = 0; i < 5; i++) { const R = rng(i + 21), ph = (lt * 1.2 + R()) % 1; ctx.globalAlpha = 1 - ph; sparkle(ctx, 620 + R() * 300, 880 - ph * 180, 16 + R() * 12, 1); ctx.globalAlpha = 1; }
} });

// 5 · the store: name in ink, address quietly, a pin drops on Netanya; the pack on the table, Matata hops
SHOT(5, { tr: 'cut', cues: L => [[L.find('מחכים'), 'whoosh', .6], [L.find('מָטָטָה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const kp = L.find('מחכים'), at = L.find('מָטָטָה'), st = L.find('בוויצמן'), nt = L.find('נתניה');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(760, 1000); photo(ctx, IMG.treat, 0, 0, 280, 280, { frame: 14, r: 6, rot: .05, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore();
  const kl = pop(lt, at - .3, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 470); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 128, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 520, 600, 64, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { mapPin(ctx, 830, 622 + dropY, .5, PAL.tang); }
  drawCat(ctx, { x: 290, y: 1240, s: 340, tail: t * 3.5, tailAmp: .5, bob: hop(lt, [kp + .05, nt + .05]) * 60, squash: beat(lt, [at, nt], .6),
    earL: Math.sin(lt * 5) * .2, earR: -Math.sin(lt * 5 + 1) * .2,
    pawUp: lt > at && lt < nt ? .9 : 0, pawPoint: .5, headTilt: Math.sin(lt * 3) * .08,
    face: { eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', look: [.8, -.4] } });
} });

END({ bridge: 'שלחו למי שהחתול שלו שומע כל שקית', lines: ['חטיפים ומזון לחתולים', '15 שנה בנתניה'] });

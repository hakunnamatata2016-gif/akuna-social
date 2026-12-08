// ============================================================
//  "3 Hanukkah mistakes with the cat"  ·  concept 3 (3 טעויות שכולם עושים)  ·  look: EDITORIAL
//  One world (paper wall + kraft table, a Hanukkah table on the 4th night). One dark beat (the lit menorah).
//  Matata is always drawn front-facing (drawCat) so he reads as one character the whole way.
//  The real product (Premio Super Gold chicken pate, from the store's site) lands on the tip. No price (site unreachable).
//  lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: '3 טעויות', look: 'editorial' });
MEDIA({ food: 'media/food.jpg' });

const WALL = '#F6EBDD', WALL_LO = '#EEDCC6', TABLE = '#D9B98C', TABLE_FRONT = '#B8915F';
const DOUGH = '#E7A24C', DOUGH_DK = '#C97F2E', JAM = '#C9283E', SUGAR = '#FFFDF7', LATKE = '#D99A3A', LATKE_DK = '#A86A1E';
const WAX = '#EAF2FF', FLAME = '#FFC83D', FLAME_IN = '#FFF3C4', BRASS = '#C9A24A', BRASS_DK = '#9C7A2E';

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
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink }); ctx.restore();
}
// "טעות 1": a hand-numbered label, the number in Karantina
function mistakeNo(ctx, n, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.6);
  const s = .8 + .2 * backOut(clamp(k)); ctx.translate(540, o.y ?? 400); ctx.scale(s, s); ctx.rotate(-.03);
  rrect(ctx, -170, -62, 340, 124, 62); fill(ctx, o.bg || PAL.tang);
  text(ctx, 'טעות', 40, 4, 70, { fill: PAL.cream });
  text(ctx, String(n), -100, 8, 112, { font: FONT.poster, fill: PAL.sun, dir: 'ltr' });
  ctx.restore();
}
function plate(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 6, 190, .18);
  ellipse(ctx, 0, 0, 190, 44); fill(ctx, '#FFFFFF');
  ellipse(ctx, 0, -2, 140, 30); fill(ctx, 'rgba(22,38,28,.05)');
  ellipse(ctx, 0, 0, 190, 44); stroke(ctx, 'rgba(22,38,28,.12)', 3);
  ctx.restore();
}
// a sufganiya: a dough ball, a red jam eye, powdered sugar
function sufganiya(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, -70, 120, 86); fill(ctx, DOUGH);
  ellipse(ctx, 0, -28, 116, 42); fill(ctx, DOUGH_DK);
  ellipse(ctx, 0, -78, 118, 74); fill(ctx, DOUGH);
  ctx.beginPath(); ctx.moveTo(-104, -96); ctx.quadraticCurveTo(0, -176, 104, -96); ctx.quadraticCurveTo(60, -112, 0, -116); ctx.quadraticCurveTo(-60, -112, -104, -96); fill(ctx, SUGAR);
  ellipse(ctx, 6, -142, 26, 16); fill(ctx, JAM);
  ellipse(ctx, 0, -146, 10, 5); fill(ctx, 'rgba(255,255,255,.5)');
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); circle(ctx, (R() - .5) * 180, -70 - R() * 70, 3 + R() * 3); fill(ctx, SUGAR); }
  ctx.restore();
}
function latke(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ellipse(ctx, 0, 6, 110, 34); fill(ctx, LATKE_DK);
  ellipse(ctx, 0, 0, 108, 32); fill(ctx, LATKE);
  for (let i = 0; i < 14; i++) { const R = rng(i + 41); ctx.beginPath(); const a = (R() - .5) * 170, b = (R() - .5) * 40; ctx.moveTo(a, b); ctx.lineTo(a + 30 * (R() - .5), b + 10 * (R() - .5)); stroke(ctx, LATKE_DK, 5); }
  ctx.restore();
}
function onion(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shadow(ctx, 0, 0, 70, .2);
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(30, -110, 80, -90, 80, -46); ctx.bezierCurveTo(80, -10, 40, 0, 0, 0); ctx.bezierCurveTo(-40, 0, -80, -10, -80, -46); ctx.bezierCurveTo(-80, -90, -30, -110, 0, -150); fill(ctx, '#B5487A');
  ctx.beginPath(); ctx.moveTo(0, -146); ctx.bezierCurveTo(14, -104, 36, -80, 34, -40); ctx.bezierCurveTo(30, -14, 12, -4, 0, -2); stroke(ctx, 'rgba(255,255,255,.35)', 5);
  ctx.beginPath(); ctx.moveTo(-6, -150); ctx.lineTo(0, -178); ctx.lineTo(8, -150); fill(ctx, '#7FA35A');
  ctx.restore();
}
// a menorah: 8 branches + shamash; `lit` candles burn (tonight, Tue evening 8.12.2026 = 5th candle), flames flicker
function menorah(ctx, x, y, s, t, lit = 4, glow = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 0, 150, .25);
  rrect(ctx, -70, -30, 140, 30, 10); fill(ctx, BRASS_DK);
  rrect(ctx, -12, -260, 24, 240, 8); fill(ctx, BRASS);
  rrect(ctx, -250, -270, 500, 22, 11); fill(ctx, BRASS);
  const xs = [-230, -170, -110, -50, 50, 110, 170, 230];
  const cand = (cx, cy, on, i) => {
    rrect(ctx, cx - 11, cy - 90, 22, 90, 6); fill(ctx, i % 2 ? WAX : '#FFE6A8');
    if (!on) return;
    const f = 1 + .12 * Math.sin(t * 17 + i * 1.7) + .06 * Math.sin(t * 31 + i);
    if (glow > 0) { const g = ctx.createRadialGradient(cx, cy - 118, 2, cx, cy - 118, 110); g.addColorStop(0, `rgba(255,200,61,${.45 * glow})`); g.addColorStop(1, 'rgba(255,200,61,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 110, cy - 228, 220, 220); }
    ctx.save(); ctx.translate(cx, cy - 98); ctx.scale(1, f);
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.bezierCurveTo(16, -18, 16, 2, 0, 4); ctx.bezierCurveTo(-16, 2, -16, -18, 0, -42); fill(ctx, FLAME);
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(7, -10, 7, 0, 0, 2); ctx.bezierCurveTo(-7, 0, -7, -10, 0, -22); fill(ctx, FLAME_IN);
    ctx.restore();
  };
  for (let i = 0; i < 8; i++) cand(xs[i], -270, i >= 8 - lit, i);
  rrect(ctx, -26, -300, 52, 30, 8); fill(ctx, BRASS);
  cand(0, -300, true, 9);                                             // shamash, higher
  ctx.restore();
}
function dreidel(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const sp = Math.sin(t * 9);
  shadow(ctx, 0, 0, 50, .2); ctx.rotate(.12 * Math.sin(t * 3));
  poly(ctx, [[-50, -150], [50, -150], [50, -60], [0, 0], [-50, -60]]); fill(ctx, PAL.sky);
  poly(ctx, [[-50 * sp, -150], [50, -150], [50, -60], [0, 0], [-50 * sp, -60]]); fill(ctx, '#3DB2E4');
  rrect(ctx, -8, -190, 16, 44, 6); fill(ctx, PAL.forest);
  text(ctx, 'נ', 4 + 10 * sp, -100, 54, { fill: PAL.cream });
  ctx.restore();
}

// 0 · HOOK — frame 0: Matata's paw is already on its way to the sufganiya; the question is on screen
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.1, 'tick', .6], [L.find('סופגנייה') - .1, 'whoosh', .5], [L.find('סופגנייה'), 'pop'], [L.find('סופגנייה') + .1, 'impact', .7]], draw(ctx, lt, t, L) {
  const sf = L.find('סופגנייה');
  const cam = angleCam(pushCam(t, lt, { y: 1000, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [sf - .05, 'close']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  plate(ctx, 730, 1180, 1.15);
  sufganiya(ctx, 730, 1180, 1.22 + .03 * hop(lt, [sf]), t);
  // powdered sugar drifting where the paw taps
  for (let i = 0; i < 6; i++) { const R = rng(i + 11), ph = (lt * .9 + R()) % 1; ctx.globalAlpha = (1 - ph) * .9; circle(ctx, 640 + R() * 150, 1040 - ph * 160, 5 + R() * 4); fill(ctx, SUGAR); ctx.globalAlpha = 1; }
  const reach = .55 + .35 * Math.max(0, Math.sin(lt * 5));
  drawCat(ctx, { x: 320, y: 1200, s: 470, tail: t * 3, tailAmp: .25, bob: hop(lt, [sf]) * 38, squash: beat(lt, [sf], .6),
    pawUp: reach, pawPoint: .9, headTilt: .14 + .05 * Math.sin(lt * 4),
    face: { eyes: lt > sf ? 'wide' : 'open', look: [.9, .4], mouth: lt > sf ? 'o' : 'smile', brow: lt > sf ? .5 : 0 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kb = 1 + .05 * hop(lt, [sf]);
  ctx.save(); ctx.translate(540, 320); text(ctx, '3 טעויות בחנוכה', 0, 0, 60, { font: FONT.body, fill: PAL.forest }); ctx.restore();
  ctx.save(); ctx.translate(540, 420); text(ctx, 'גם החתול שלכם', 0, 0, 104, { fill: PAL.ink }); ctx.restore();
  ctx.save(); ctx.translate(540, 550); ctx.scale(kb, kb); text(ctx, 'טועם סופגנייה?', 0, 0, 124, { fill: PAL.tang }); ctx.restore();
  const kx = inv(sf + .05, sf + .25, lt);
  if (kx > 0) { ctx.save(); applyCam(ctx, cam, 1); ctx.translate(730, 1080); const s = 1 + (1 - clamp(kx)) * .8; ctx.scale(s, s); ctx.globalAlpha = clamp(kx * 1.5); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-110, -110); ctx.lineTo(110, 110); ctx.moveTo(110, -110); ctx.lineTo(-110, 110); stroke(ctx, '#D7263D', 26); ctx.restore(); }
  note(ctx, 'חנוכה, נר חמישי', 760, 720, 0, 0, inv(.3, .8, lt), { noLine: true, size: 68, col: PAL.forest });
} });

// 1 · mistake 1: he can't taste sweet at all — the sugar "meter" stays at 0
SHOT(1, { cues: L => [[L.find('ראשונה'), 'impact', .7], [L.find('מתוק'), 'boing', .6], [L.find('שמן'), 'pop']], draw(ctx, lt, t, L) {
  const r1 = L.find('ראשונה'), sw = L.find('מתוק'), oil = L.find('שמן');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03 }), lt, [[0, 'wide'], [sw - .05, 'dutch']]);
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  plate(ctx, 740, 1180, .9);
  sufganiya(ctx, 740, 1180, .95, t);
  const sniff = lt < sw;
  drawCat(ctx, { x: 360, y: 1200, s: 410, tail: t * (sniff ? 2 : 1), bob: hop(lt, [r1]) * 30, squash: beat(lt, [r1, sw], .6),
    headTilt: sniff ? .2 + .03 * Math.sin(lt * 22) : -.12,
    face: { eyes: sniff ? 'open' : 'half', look: sniff ? [.9, .5] : [-.2, -.1], mouth: sniff ? 'o' : 'flat', brow: sniff ? 0 : .35 } });
  if (sniff) for (let k = 0; k < 3; k++) { const p = ((lt * 1.4) + k / 3) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.moveTo(600 - p * 90, 1020 - p * 120 - k * 18); ctx.quadraticCurveTo(570 - p * 90, 1000 - p * 120, 550 - p * 110, 1020 - p * 140); stroke(ctx, 'rgba(22,38,28,.35)', 6); ctx.globalAlpha = 1; }
  mistakeNo(ctx, 1, inv(-.05, .2, lt), { y: 380 });
  headline(ctx, 'לא מרגיש מתוק', 530, inv(sw - .2, sw + .2, lt), { size: 116 });
  const ko = inv(oil - .1, oil + .5, lt); if (ko > 0) for (let i = 0; i < 4; i++) { const R = rng(i + 51), ph = clamp(ko * 1.4 - R() * .4); ctx.save(); ctx.translate(660 + i * 50, 1100 + ph * 70); ctx.scale(.5, .5); ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(24, -10, 30, 8, 30, 20); ctx.arc(0, 20, 30, 0, Math.PI); ctx.bezierCurveTo(-30, 8, -24, -10, 0, -40); fill(ctx, '#F2C14E'); ctx.restore(); }
  note(ctx, 'רק שמן', 840, 1000, 760, 1090, inv(oil, oil + .4, lt), { col: PAL.tang, size: 80, bend: -40 });
  const kz = pop(lt, sw - .05, .4);
  if (kz > 0) { ctx.save(); ctx.translate(760, 820); ctx.scale(kz, kz); ctx.rotate(.06); text(ctx, 'מתוק', 70, 0, 64, { font: FONT.body, fill: PAL.ink }); text(ctx, '0', -70, 6, 150, { font: FONT.poster, fill: PAL.tang, dir: 'ltr' }); ctx.restore(); }
} });

// 2 · mistake 2: latkes — the onion inside is toxic to cats. The onion rolls out, a TOXIC stamp, Matata jumps back
SHOT(2, { cues: L => [[L.find('שנייה'), 'impact', .7], [L.find('לביבות'), 'pop'], [L.find('הבצל'), 'whoosh', .6], [L.find('רעיל'), 'impact', .9]], draw(ctx, lt, t, L) {
  const r2 = L.find('שנייה'), lb = L.find('לביבות'), bz = L.find('הבצל'), tx = L.find('רעיל');
  const cam = angleCam(pushCam(t, lt, { y: 980, z: 1.02, push: .03, shake: 3 }), lt, [[0, 'wide'], [bz - .05, 'dutch'], [tx - .05, 'wide']]);
  const sh = hit(lt, tx, 16); cam.x += sh[0]; cam.y += sh[1];
  studio(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const kl = pop(lt, lb - .15, .45);
  plate(ctx, 360, 1180, 1);
  if (kl > 0) { latke(ctx, 340, 1160, .95 * kl, -.04); latke(ctx, 390, 1130, .9 * kl, .05); latke(ctx, 355, 1100, .85 * kl, -.02); }
  const ro = easeOut(inv(bz - .1, bz + .5, lt));
  if (lt > bz - .1) onion(ctx, lerp(320, 190, ro), 1180, .8, -ro * 1.4);
  const back = lt > tx;
  drawCat(ctx, { x: back ? 790 : 750, y: 1200, s: 400, flip: true, tail: t * 3, bob: hop(lt, [tx + .02], .45) * 30, squash: beat(lt, [r2, tx], .7),
    headTilt: back ? -.18 : .14, pawUp: back ? .9 : 0, pawPoint: -.4,
    face: { eyes: back ? 'wide' : 'open', look: [.9, .3], mouth: back ? 'o' : 'smile', brow: back ? .9 : 0 } });
  mistakeNo(ctx, 2, inv(-.05, .2, lt), { y: 380 });
  headline(ctx, 'לביבות עם בצל', 530, inv(lb - .2, lb + .2, lt), { size: 116 });
  const ks = inv(tx - .12, tx + .08, lt);
  if (ks > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(300, 780); ctx.rotate(-.12); const s = 1 + (1 - clamp(ks)) * .9; ctx.scale(s, s); ctx.globalAlpha = clamp(ks * 1.4) * .92;
    rrect(ctx, -170, -76, 340, 152, 20); stroke(ctx, PAL.tang, 11); text(ctx, 'רעיל', 0, 4, 120, { font: FONT.poster, fill: PAL.tang }); ctx.restore(); }
} });

// 3 · mistake 3 (the dark beat): the room goes dark, the menorah burns (4 candles + shamash, tonight), Matata eyes the jump
SHOT(3, { but: true, dark: true, cues: L => [[L.find('שלישית'), 'impact', .7], [L.find('חנוכייה'), 'sparkle', .8], [L.find('קפיצה'), 'boing', .7]], draw(ctx, lt, t, L) {
  const r3 = L.find('שלישית'), mn = L.find('חנוכייה'), jp = L.find('קפיצה');
  const cam = angleCam(pushCam(t, lt, { y: 960, z: 1.02, push: .025, shake: 2 }), lt, [[0, 'wide'], [jp - .1, 'dutch']]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10261A'; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#1B3A27'; ctx.fillRect(-600, 1130, 2280, 1200);
  ctx.fillStyle = 'rgba(255,200,61,.12)'; ctx.fillRect(-600, 1130, 2280, 8);
  const km = easeOut(inv(mn - .3, mn + .1, lt));
  menorah(ctx, 700, 1130, .68, t, 5, km);
  // the window sill line and the cat on the floor below, measuring the jump
  const crouch = lt > jp - .3 && lt < jp, up = hop(lt, [jp], .55);
  drawCat(ctx, { x: 250, y: 1236, s: 330, tail: t * (crouch ? 6 : 2), tailAmp: crouch ? .7 : .4, bob: up * 55, squash: crouch ? .35 : beat(lt, [r3], .6),
    headTilt: -.08, face: { eyes: 'wide', look: [.9, -.8], mouth: lt > jp ? 'o' : 'smile', brow: .4 } });
  // dotted jump arc from the cat to the flames
  const ka = inv(jp - .3, jp + .3, lt);
  if (ka > 0) { ctx.save(); ctx.setLineDash([14, 16]); ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30 * ka; ctx.lineTo(lerp(320, 600, u), lerp(1080, 930, u) - Math.sin(u * Math.PI) * 220); } stroke(ctx, 'rgba(255,200,61,.75)', 6); ctx.restore(); }
  mistakeNo(ctx, 3, inv(-.05, .2, lt), { y: 380, bg: PAL.tang });
  headline(ctx, 'חנוכייה בגובה קפיצה', 530, inv(mn - .2, mn + .2, lt), { size: 96, col: PAL.cream });
  note(ctx, 'זהירות, שפם!', 720, 760, 0, 0, inv(jp + .2, jp + .6, lt), { noLine: true, size: 70, col: PAL.sun });
} });

// 4 · the tip: the real product from the store's shelf (framed photo), a dreidel spins, Matata celebrates
SHOT(4, { cues: L => [[L.find('במקום'), 'whoosh', .6], [L.find('פטה'), 'pop'], [L.find('מהמדף'), 'tick'], [L.find('חוגג'), 'sparkle', .8]], draw(ctx, lt, t, L) {
  const ins = L.find('במקום'), pt = L.find('פטה'), cel = L.find('חוגג'), sh = L.find('מהמדף');
  const cam = angleCam(pushCam(t, lt, { y: 930, z: 1, push: .03 }), lt, [[0, 'wide'], [pt - .05, 'dutch'], [cel - .05, 'wide']]);
  studio(ctx, cam, t, { table: 1220 });
  applyCam(ctx, cam, 1);
  const kp = pop(lt, pt - .2, .5);
  if (kp > 0) { ctx.save(); ctx.translate(640, 870 + (1 - kp) * 80); ctx.scale(.9 + .1 * kp, .9 + .1 * kp); photo(ctx, IMG.food, 0, 0, 540, 540, { frame: 20, r: 6, rot: .015, lt, push: .02, frameCol: '#FFFFFF' }); ctx.restore(); }
  if (lt > cel - .2) dreidel(ctx, 960, 1230, .7 * pop(lt, cel - .2, .4), t);
  const party = lt > cel;
  drawCat(ctx, { x: 190, y: 1240, s: 300, tail: t * 4, tailAmp: .55, bob: hop(lt, [pt + .05, cel + .05]) * 50, squash: beat(lt, [pt, cel], .6),
    pawUp: lt > pt && !party ? .8 : (party ? .5 + .4 * Math.abs(Math.sin(lt * 6)) : 0), pawPoint: .4, headTilt: party ? .12 * Math.sin(lt * 5) : .06,
    face: { eyes: party ? 'happy' : (lt > pt ? 'wide' : 'open'), mouth: party ? 'grin' : (lt > pt ? 'o' : 'smile'), look: [.8, -.3], blush: party } });
  if (party) for (let i = 0; i < 5; i++) { const R = rng(i + 31), ph = (lt * 1.2 + R()) % 1; ctx.globalAlpha = 1 - ph; sparkle(ctx, 180 + R() * 280, 900 - ph * 200, 18 + R() * 12, 1); ctx.globalAlpha = 1; }
  headline(ctx, 'במקום זה', 380, inv(ins - .1, ins + .25, lt), { size: 64, font: FONT.body, col: PAL.tang });
  headline(ctx, 'פטה עוף לחתול', 490, inv(pt - .2, pt + .2, lt), { size: 116 });
} });

// 5 · the store: name in ink, address quietly, a pin drops on Netanya; Matata hops in front of the menorah (lit, daylight)
SHOT(5, { tr: 'cut', cues: L => [[L.find('נתראה'), 'whoosh', .6], [L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const kp = L.find('נתראה'), hc = L.find('חנות'), at = L.find('מטטה'), st = L.find('ויצמן'), nt = L.find('נתניה');
  const cam = angleCam(pushCam(t, lt, { y: 940, z: 1, push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  studio(ctx, cam, t, { table: 1230 });
  applyCam(ctx, cam, 1);
  menorah(ctx, 690, 1170, .55, t, 5, .7);
  plate(ctx, 900, 1200, .45); sufganiya(ctx, 900, 1200, .45, t);
  const kl = pop(lt, at - .3, .5);
  if (kl > 0) { ctx.save(); ctx.translate(540, 560); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 128, { fill: PAL.forest }); ctx.restore(); }
  const kh = easeOut(inv(hc - .1, hc + .3, lt)); if (kh > 0) { ctx.save(); ctx.globalAlpha = kh; text(ctx, 'חנות החיות', 540, 420, 64, { font: FONT.body, fill: PAL.tang }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24', 540, 690, 64, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { mapPin(ctx, 370, 712 + dropY, .55, PAL.tang); }
  drawCat(ctx, { x: 250, y: 1240, s: 330, tail: t * 3.5, tailAmp: .5, bob: hop(lt, [kp + .05, nt + .05]) * 60, squash: beat(lt, [at, nt], .6),
    pawUp: lt > at && lt < nt ? .9 : 0, pawPoint: .5, headTilt: Math.sin(lt * 3) * .08,
    face: { eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', look: [.8, -.4] } });
} });

END({ bridge: 'סופגנייה לכם. פטה לו.', lines: ['מזון, חטיפים ועצות לחתולים', '15 שנה בנתניה'] });

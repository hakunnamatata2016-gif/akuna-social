// ============================================================
//  "Hauling a food bag in the RAIN?"  ·  3D (R3)  ·  store ad (Thursday) · the service: home delivery from Netanya across the Sharon  ·  24.12.2026
//  Frame 0 = an event: Matata, big face, is mid-shove against a huge food bag (the store's real catalog photo on its front),
//  rain streams down the window. The bag leans onto his back, the dog waits at an empty bowl. BUT (light change, no grey):
//  "why haul at all?" A chat message goes out, the bag lands home. Tip: order when a week is left, so there's no panic switch.
//  Store invite with the address. Rules (Liron 18.12): one soft camera move per shot, new framing = cut, faces ease over 4-8
//  frames, blink + breath, jumps with prep and landing, no beat() jitter, no angleCam snaps, no whip, no flash.
// ============================================================
SERIES({ badge: 'משלוח עד הבית', look: 'editorial' });
MEDIA({ bag: 'media/bag.jpg' });

const T3 = R3.T;
const CAT3 = R3.makeCat(), DOG3 = R3.makeDog(), WIN = R3.makeWindow(), BOWL3 = R3.makeBowl();
let BAG_ = null; const bagM = () => BAG_ || (BAG_ = R3.makeBag(IMG.bag, { crop: [.262, .075, .632, .93], bg: '#F4F1EC', side: '#E6DFD6' }));
WIN.position.set(1.05, 2.0, -3.7); WIN.scale.setScalar(.8);
const BH = .78;                                                       // bag height at scale 1
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const sm = (lt, keys) => kf(lt, keys, easeIO);                        // every face / limb channel eases, never a 1-frame switch
const camAt = (lt, a, b, dur, fov) => { const u = easeIO(clamp(lt / dur)); return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], u)), look: a.look.map((v, i) => lerp(v, b.look[i], u)), fov }; };
function jump(lt, a, d = .42) {                                       // crouch -> stretch + arc -> squash on landing -> settle
  const prep = inv(a - .16, a, lt), air = inv(a, a + d, lt), land = inv(a + d, a + d + .14, lt), settle = inv(a + d + .14, a + d + .34, lt);
  const y = air > 0 && air < 1 ? Math.sin(air * Math.PI) : 0;
  let sq = 0; if (lt < a) sq = .7 * Math.sin(prep * Math.PI / 2); else if (air < 1) sq = -.45 * Math.sin(air * Math.PI); else if (land < 1) sq = .6 * Math.sin(land * Math.PI); else sq = .12 * Math.sin(settle * Math.PI) * (1 - settle);
  return { u: easeIO(air), y, sq };
}
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 22);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink, shadow: o.shadow, blur: 22, sy: 3 }); ctx.restore();
}
function hand(ctx, str, x, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.6);
  ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); text(ctx, str, 0, 0, o.size || 84, { font: FONT.hand, fill: o.col || PAL.ink, weight: 700 }); ctx.restore();
}
function scribble(ctx, pts, k, col = PAL.tang, lw = 9, dash) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); rem -= seg[i - 1]; }
  ctx.stroke(); ctx.restore();
}
function arrowHand(ctx, x1, y1, x2, y2, k, col = PAL.tang) {
  const mx = (x1 + x2) / 2 + (y2 - y1) * .25, my = (y1 + y2) / 2 - (x2 - x1) * .25, P = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20; P.push([(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2]); }
  scribble(ctx, P, inv(0, .75, k), col, 11);
  const kh = inv(.75, 1, k); if (kh > 0) { const a = Math.atan2(y2 - P[18][1], x2 - P[18][0]);
    scribble(ctx, [[x2 - 46 * Math.cos(a - .5), y2 - 46 * Math.sin(a - .5)], [x2, y2], [x2 - 46 * Math.cos(a + .5), y2 - 46 * Math.sin(a + .5)]], kh, col, 11); }
}
// a few rain streaks drifting across the foreground glass of the shot (very light, only in the rainy shots)
function rainVeil(ctx, t, a = .22) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = `rgba(120,150,170,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const R = rng(17); for (let i = 0; i < 26; i++) { const x = R() * 1180 - 50, sp = 1400 + R() * 900, y = ((R() * 2200 + t * sp) % 2200) - 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 16, y + 70); ctx.stroke(); }
  ctx.restore();
}
// a generic chat on a phone (not any app's UI): header with the store name, two bubbles
function phone(ctx, k, kMsg, kReply, t) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const x = 96, y = 470 + (1 - easeOut(k)) * 900, w = 400, h = 660; ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-.05 * easeOut(k)); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(22,38,28,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, x, y, w, h, 54); fill(ctx, '#16261C'); ctx.shadowColor = 'transparent';
  rrect(ctx, x + 16, y + 16, w - 32, h - 32, 42); fill(ctx, '#FFF4EA');
  rrect(ctx, x + 16, y + 16, w - 32, 110, 42); fill(ctx, PAL.forest); ctx.fillRect(x + 16, y + 90, w - 32, 36);
  text(ctx, 'אקונה מטטה', x + w / 2 + 10, y + 74, 40, { fill: '#fff' }); circle(ctx, x + 70, y + 72, 9); fill(ctx, '#7FE0A8');
  const b1 = easeOut(kMsg); if (b1 > 0) { ctx.globalAlpha = clamp(b1 * 1.5); const by = y + 190 + (1 - b1) * 30;
    rrect(ctx, x + 70, by, w - 110, 120, 30); fill(ctx, '#CDEFD6'); text(ctx, 'שק אחד הביתה,', x + w / 2 + 20, by + 48, 38, { font: FONT.body, fill: PAL.ink }); text(ctx, 'בבקשה', x + w / 2 + 20, by + 94, 38, { font: FONT.body, fill: PAL.ink });
    text(ctx, '✓✓', x + 112, by + 100, 26, { font: FONT.body, fill: PAL.sky, dir: 'ltr' }); ctx.globalAlpha = 1; }
  const b2 = easeOut(kReply); if (b2 > 0) { ctx.globalAlpha = clamp(b2 * 1.5); const by = y + 350 + (1 - b2) * 30;
    rrect(ctx, x + 40, by, w - 120, 96, 30); fill(ctx, '#fff'); text(ctx, 'בדרך אליכם!', x + w / 2 - 20, by + 60, 40, { fill: PAL.forest }); ctx.globalAlpha = 1; }
  else if (kMsg >= 1) { for (let i = 0; i < 3; i++) { circle(ctx, x + 90 + i * 30, y + 380, 8 + 3 * Math.max(0, Math.sin(t * 8 - i))); fill(ctx, 'rgba(22,38,28,.35)'); } }
  ctx.restore();
}
const HOME = { bg: '#E9E1D6', key: 1.35, hemi: .45, rim: 1.0, noTone: true };

// 0 · HOOK: frame 0 = mid-shove. Big face beside a big bag, rain on the window. On "גשם" he turns to us, eyes wide: really?
SHOT(0, { captions: false, cues: L => [[.03, 'whoosh', .45], [.35, 'tick', .4], [L.find('גשם') - .02, 'impact', .7]], draw(ctx, lt, t, L) {
  const gs = L.find('גשם');
  const cam = camAt(lt, { pos: [.62, 1.02, 3.05], look: [.12, .84, 0] }, { pos: [.58, 1.0, 2.8], look: [.12, .84, 0] }, 2.6, 30);
  WIN.userData.draw(t); const B = bagM(); R3.show(WIN, B, CAT3);
  const shove = Math.max(0, Math.sin(lt * 5.2 + 1.2));                       // rhythmic shoves; the bag inches left each time
  const bx = -.5 - .05 * (lt * .9 + .15 * Math.sin(lt * 5.2));
  B.position.set(bx, 0, -.05); B.rotation.set(0, .42, -.025 * shove); B.scale.setScalar(1.55);
  R3.poseCat(CAT3, { t, x: bx + .98, z: .32, yaw: -1.05, scale: 1.0, squash: .25 * shove * (1 - inv(gs - .2, gs + .1, lt)),
    headNod: sm(lt, [[0, .22], [gs - .25, .22], [gs + .05, -.05]]), headYaw: sm(lt, [[0, 0], [gs - .25, 0], [gs + .1, .95]]), headTilt: sm(lt, [[0, 0], [gs, 0], [gs + .2, .14]]),
    eyes: 'open', eyeK: sm(lt, [[0, .3], [gs - .25, .3], [gs + .05, 1.2]]), brow: sm(lt, [[0, -.55], [gs - .2, -.55], [gs + .1, .55]]),
    look: sm(lt, [[0, [-.6, 0]], [gs - .2, [-.6, 0]], [gs + .1, [0, 0]]]), mouthO: sm(lt, [[0, .15], [gs - .2, .15], [gs + .1, .55]]),
    ear: [sm(lt, [[0, .35], [gs, .35], [gs + .2, -.1]]), sm(lt, [[0, .35], [gs, .35], [gs + .2, -.1]])], pawUp: .25 + .2 * shove * (1 - inv(gs - .2, gs + .1, lt)), tail: t * 2.4, tailAmp: .3 });
  R3.frame(ctx, null, cam, HOME);
  rainVeil(ctx, t, .16);
  headline(ctx, 'סוחבים שק בגשם?', 372, 1, { size: 112, col: PAL.forest });
} });

// 1 · ESCALATION, wide: the dog sits by an empty bowl (tail going), Matata shoves... and on "גב" the bag leans onto his back.
SHOT(1, { cues: L => [[L.find('כבד'), 'impact', .6], [L.find('רעב') - .05, 'boing', .45], [L.find('גב') - .05, 'whoosh', .4], [L.find('גב') + .2, 'impact', .7], [L.find('מתלונן'), 'pop', .5]], draw(ctx, lt, t, L) {
  const kb = L.find('כבד'), ra = L.find('רעב'), gb = L.find('גב'), mt = L.find('מתלונן');
  const cam = camAt(lt, { pos: [-.15, 1.2, 6.5], look: [-.1, .72, 0] }, { pos: [-.1, 1.18, 6.0], look: [-.1, .74, 0] }, L.le + .8, 30);
  WIN.userData.draw(t); const B = bagM(); R3.show(WIN, B, CAT3, DOG3, BOWL3);
  BOWL3.position.set(-1.25, 0, 1.0);
  const lean = sm(lt, [[0, 0], [gb - .1, 0], [gb + .25, .5], [gb + .4, .44], [gb + .55, .48]]);   // tips toward +x, settles on his back
  B.position.set(.05 + lean * .28, Math.sin(lean) * .25, .1); B.rotation.set(0, .25, -lean); B.scale.setScalar(1.4);
  const push = lt < gb ? Math.max(0, Math.sin(lt * 5)) : 0, under = sm(lt, [[gb + .1, 0], [gb + .35, 1]]);
  R3.poseCat(CAT3, { t: t + 2, x: .95, z: .25, yaw: -.9, scale: .85, squash: .2 * push + .75 * under,
    eyes: 'open', eyeK: sm(lt, [[0, .45], [gb, .45], [gb + .2, .25], [mt, .25], [mt + .3, .9]]), brow: sm(lt, [[0, -.5], [mt, -.5], [mt + .3, .3]]),
    headYaw: sm(lt, [[0, 0], [mt - .1, 0], [mt + .3, .8]]), look: sm(lt, [[0, [-.5, 0]], [mt, [-.5, 0]], [mt + .3, [0, 0]]]),
    mouthO: sm(lt, [[0, .1], [gb + .15, .1], [gb + .3, .6], [mt + .5, .35]]), ear: [sm(lt, [[0, .3], [gb, .3], [gb + .25, .6]]), sm(lt, [[0, .3], [gb, .3], [gb + .25, .6]])],
    pawUp: .2 + .2 * push, tail: t * 2, tailAmp: .25 });
  const dh = hop(lt, [ra - .05], .4);
  R3.poseDog(DOG3, { t: t + 4, x: -1.3, z: .45, yaw: .45, scale: .95, hop: dh * .35, squash: .3 * Math.sin(inv(ra - .05, ra + .35, lt) * Math.PI) * (dh > 0 ? 0 : 1),
    headDrop: sm(lt, [[0, 0], [ra + .3, 0], [ra + .6, .35], [gb, .35], [gb + .3, 0]]), look: sm(lt, [[0, [.5, 0]], [ra + .3, [.5, 0]], [ra + .6, [.3, -.6]], [gb, [.3, -.6]], [gb + .3, [.8, 0]]]),
    eyes: 'open', eyeK: sm(lt, [[0, 1.15], [gb + .2, 1.15], [gb + .4, 1.25]]), brow: sm(lt, [[0, .5], [gb, .5], [gb + .3, .8]]), mouthO: 0, grin: .3, tongue: lt < gb ? .7 : 0,
    headTilt: sm(lt, [[0, .18], [ra, .18], [ra + .4, -.12]]), ear: [-.15, -.15], tail: t * 9, tailAmp: .45 });
  R3.frame(ctx, null, cam, HOME);
  rainVeil(ctx, t, .12);
  const [cx, cy] = R3.toScreen(.95, 1.15, .25);
  hand(ctx, 'אוף...', cx + 70, cy - 120, inv(mt - .05, mt + .3, lt), { col: PAL.ember, size: 100, rot: .06 });
} });

// 2 · THE BUT: the room goes dark, one warm spot. He sits, the bag behind him in shadow. "Wait... why HAUL?" ears up, slow smile, a spark.
SHOT(2, { but: true, dark: true, cues: L => [[L.find('רגע'), 'tick', .5], [L.find('לסחוב') - .05, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const rg = L.find('רגע'), ls = L.find('לסחוב');
  const cam = camAt(lt, { pos: [.1, 1.08, 4.6], look: [.1, .8, .3] }, { pos: [.1, 1.06, 4.1], look: [.1, .82, .3] }, L.le + .8, 28);
  const B = bagM(); B.position.set(-.55, 0, -.4); B.rotation.set(0, .3, 0); B.scale.setScalar(1.4); R3.show(B, CAT3);
  const dim = sm(lt, [[0, 0], [.45, 1]]);
  R3.poseCat(CAT3, { t: t + 7, x: .25, z: .55, yaw: -.15, scale: 1.0, eyes: 'open',
    eyeK: sm(lt, [[0, .7], [rg, .7], [rg + .25, 1.05], [ls, 1.05], [ls + .25, 1.22]]), brow: sm(lt, [[0, -.2], [rg, -.2], [rg + .3, .4], [ls, .4], [ls + .3, .7]]),
    look: sm(lt, [[0, [-.6, -.2]], [rg, [-.6, -.2]], [rg + .3, [.2, .6]], [ls, [.2, .6]], [ls + .3, [0, 0]]]),
    headTilt: sm(lt, [[0, 0], [rg, 0], [rg + .35, .2], [ls, .2], [ls + .4, 0]]), headNod: sm(lt, [[0, .1], [rg, .1], [rg + .3, -.12], [ls + .3, 0]]),
    grin: sm(lt, [[ls, 0], [ls + .4, .9]]), mouthO: 0, ear: [sm(lt, [[0, .3], [rg, .3], [rg + .25, -.2]]), sm(lt, [[0, .3], [rg, .3], [rg + .25, -.2]])], tail: t * 1.4, tailAmp: .22 });
  R3.frame(ctx, null, cam, { bg: '#1E2A20', key: lerp(1.3, 2.2, dim), hemi: lerp(.4, .06, dim), rim: lerp(1.0, 2.4, dim), noTone: true });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const [cx, cy] = R3.toScreen(.25, .7, .55);
  const g = ctx.createRadialGradient(cx, cy, 260, cx, cy, 900); g.addColorStop(0, 'rgba(10,22,15,0)'); g.addColorStop(1, `rgba(10,22,15,${(.82 * dim).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  const ks = inv(ls - .05, ls + .35, lt); if (ks > 0) { const [hx, hy] = R3.toScreen(.25, 1.75, .55); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    sparkle(ctx, hx + 90, hy - 20, 46 * easeOut(ks) * (1 + .08 * Math.sin(lt * 9)), 1, PAL.sun); sparkle(ctx, hx + 160, hy + 40, 22 * easeOut(inv(.3, 1, ks)), 1, PAL.sun); ctx.restore(); }
} });

// 3 · THE SERVICE: a phone slides in, the message goes out on "וואטסאפ", the reply on "מביאים", and the real bag lands at home
//     (prep, touch, two soft bounces). Matata and the dog both react. On "השרון": a handwritten "בכל השרון" with a pin.
SHOT(3, { cues: L => [[L.find('וואטסאפ') - .1, 'whoosh', .5], [L.find('וואטסאפ') + .1, 'pop', .6], [L.find('מביאים'), 'ding', .5], [L.find('הבית') - .02, 'impact', .8], [L.find('שרון'), 'sparkle', .6]], draw(ctx, lt, t, L) {
  const wa = L.find('וואטסאפ'), mb = L.find('מביאים'), hb = L.find('הבית'), sr = L.find('שרון');
  const cam = camAt(lt, { pos: [-.55, 1.18, 6.3], look: [.42, .72, 0] }, { pos: [-.5, 1.16, 5.9], look: [.42, .74, 0] }, L.le + .8, 30);
  WIN.userData.draw(t * .6, .4); const B = bagM(); R3.show(WIN, B, CAT3, DOG3);
  const fall = inv(hb - .32, hb, lt), b1 = inv(hb, hb + .26, lt), b2 = inv(hb + .26, hb + .42, lt);
  const py = lt < hb ? lerp(2.8, 0, easeIn(fall)) : (b1 < 1 ? Math.sin(b1 * Math.PI) * .1 : Math.sin(b2 * Math.PI) * .03);
  const psq = lt >= hb && lt < hb + .12 ? Math.sin(inv(hb, hb + .12, lt) * Math.PI) : 0;
  B.position.set(.45, py, .1); B.rotation.set(0, -.12 + Math.sin(lt * 1.1) * .03, 0); B.scale.set(1.4 * (1 + psq * .05), 1.4 * (1 - psq * .07), 1.4 * (1 + psq * .05)); B.visible = lt > hb - .32;
  const J = jump(lt, hb + .15, .38);
  R3.poseDog(DOG3, { t: t + 4, x: -.35, z: .55, yaw: .5, scale: .95, hop: J.y * .9, squash: J.sq, eyes: 'open', eyeK: sm(lt, [[0, 1], [hb, 1], [hb + .2, 1.2], [hb + 1.2, .2]]),
    look: [.6, .1], grin: sm(lt, [[hb, .3], [hb + .3, 1]]), mouthO: 0, tongue: lt > hb + .2 ? 1 : 0, headTilt: sm(lt, [[0, .15], [hb + .6, .15], [hb + 1, -.1]]), ear: [-.2, -.2], tail: t * (lt > hb ? 14 : 6), tailAmp: lt > hb ? .6 : .35 });
  R3.poseCat(CAT3, { t: t + 2, x: 1.3, z: .5, yaw: -.55, scale: .82, squash: sm(lt, [[0, 0], [hb, 0], [hb + .1, .35], [hb + .3, 0]]),
    eyes: 'open', eyeK: sm(lt, [[0, 1], [hb - .1, 1], [hb + .1, 1.2], [sr, 1.2], [sr + .25, .15]]), look: sm(lt, [[0, [-.6, .2]], [hb, [-.6, .2]], [hb + .3, [-.4, 0]]]),
    grin: sm(lt, [[0, .2], [hb, .2], [hb + .3, .9]]), mouthO: 0, brow: sm(lt, [[0, .1], [hb, .1], [hb + .2, .5]]), headTilt: sm(lt, [[0, -.1], [sr, -.1], [sr + .4, .15]]),
    ear: [-.05, -.05], pawUp: sm(lt, [[0, 0], [sr - .1, 0], [sr + .2, .7], [sr + .9, .7], [sr + 1.2, 0]]), tail: t * 3, tailAmp: .35 });
  R3.frame(ctx, null, cam, { bg: '#EFE6DA', key: 1.4, hemi: .45, rim: 1.0, noTone: true });
  phone(ctx, inv(0, .45, lt), inv(wa - .05, wa + .3, lt), inv(mb - .05, mb + .3, lt), t);
  const kk = inv(hb + .1, hb + .45, lt); hand(ctx, 'עד הבית', 780, 470, kk, { col: PAL.ember, size: 104, rot: -.06 });
  const ks = inv(sr - .1, sr + .3, lt);
  if (ks > 0) { hand(ctx, 'בכל השרון', 760, 590, ks, { col: PAL.forest, size: 84, rot: -.05 });
    const dropY = kf(lt, [[sr - .2, -500], [sr + .1, 0, easeIn]]); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 960, 545 + dropY, .32, PAL.tang); ctx.restore(); }
} });

// 4 · THE TIP (hero): long lens, slow orbit on the bag. A dashed line draws across its lower part: "a week left" -> order.
//     Matata taps the line with a paw. Then the label holds sharp.
SHOT(4, { cues: L => [[L.find('שבוע') - .05, 'tick', .7], [L.find('שבוע') + .3, 'pop', .5], [L.find('מחליפים'), 'whoosh', .35], [L.find('בבהלה'), 'boing', .4]], draw(ctx, lt, t, L) {
  const sv = L.find('שבוע'), mc = L.find('מחליפים'), bh = L.find('בבהלה');
  const orbit = lerp(-.16, .12, easeIO(clamp(lt / (L.le + 1)))), R = 11.5;
  const cam = { pos: [.25 + Math.sin(orbit) * R, 1.55, .3 + Math.cos(orbit) * R], look: [.15, .72, .3], fov: 17 };
  const B = bagM(); B.position.set(0, 0, .3); B.rotation.set(0, -.1, 0); B.scale.setScalar(1.45); B.visible = true; R3.show(B, CAT3);
  R3.poseCat(CAT3, { t: t + 5, x: .82, z: .75, yaw: -.75, scale: .72, eyes: 'open', eyeK: sm(lt, [[0, 1], [sv, 1], [sv + .2, 1.15], [bh, 1.15], [bh + .3, .2]]),
    look: sm(lt, [[0, [0, 0]], [sv - .3, [0, 0]], [sv, [-.7, -.3]], [mc, [-.7, -.3]], [mc + .3, [0, 0]]]), headYaw: sm(lt, [[0, .4], [sv - .3, .4], [sv, -.2], [mc, -.2], [mc + .3, .5]]),
    pawUp: sm(lt, [[0, 0], [sv - .15, 0], [sv + .1, .85], [sv + .8, .85], [sv + 1.1, 0]]), grin: sm(lt, [[0, .3], [bh, .3], [bh + .3, 1]]), mouthO: 0,
    headTilt: sm(lt, [[0, 0], [mc, 0], [mc + .4, .16]]), brow: sm(lt, [[0, .2], [mc, .2], [mc + .3, -.2], [bh, -.2], [bh + .3, .4]]), ear: [-.05, -.05], tail: t * 2.6, tailAmp: .3 });
  R3.frame(ctx, null, cam, WARM4);
  const p1 = R3.toScreen(-.47, BH * 1.45 * .24, .46), p2 = R3.toScreen(.47, BH * 1.45 * .24, .46);
  scribble(ctx, [[p1[0] - 20, p1[1]], [p2[0] + 20, p2[1]]], inv(sv - .1, sv + .35, lt), PAL.tang, 11, [26, 18]);
  hand(ctx, 'נשאר שבוע', p1[0] - 10, p1[1] + 92, inv(sv, sv + .35, lt), { col: PAL.tang, size: 78, rot: -.03 });
  headline(ctx, 'נשאר שבוע? מזמינים', 372, inv(sv - .15, sv + .2, lt), { size: 96, col: PAL.forest });
  headline(ctx, 'ולא מחליפים אוכל בלחץ', 482, inv(mc - .1, mc + .25, lt), { size: 64, col: PAL.ink, font: FONT.body });
} });
const WARM4 = { bg: '#F3DFC6', key: 1.3, rim: 1.0, noTone: true };

// 5 · THE STORE: Matata hops onto the bag (prep, arc, landing), the dog wags beside it. Name, street, a pin on Netanya.
SHOT(5, { cues: L => [[L.find('קפצו') - .2, 'boing', .5], [L.find('לוויצמן'), 'pop', .5], [L.find('נתניה') - .25, 'whoosh', .5], [L.find('נתניה'), 'impact', .7], [L.find('מטטה') - .3, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const kp = L.find('קפצו'), vz = L.find('לוויצמן'), nt = L.find('נתניה'), am = L.find('מטטה') - .3;
  const cam = camAt(lt, { pos: [.1, 1.6, 7.6], look: [.1, 1.45, .2] }, { pos: [.1, 1.6, 7.1], look: [.1, 1.45, .2] }, L.le + 2, 30);
  WIN.userData.draw(t * .4, .2); const B = bagM(); B.position.set(.35, 0, 0); B.rotation.set(0, -.15, 0); B.scale.setScalar(1.3); B.visible = true; R3.show(WIN, B, CAT3, DOG3);
  const J = jump(lt, kp - .05, .45), top = BH * 1.3;
  R3.poseCat(CAT3, { t: t + 9, x: lerp(1.25, .38, J.u), z: lerp(.6, .02, J.u), yaw: sm(lt, [[0, -.9], [kp + .3, -.9], [kp + .7, .1]]), scale: .72, squash: J.sq,
    eyes: 'open', eyeK: sm(lt, [[0, 1], [nt, 1], [nt + .25, .14], [am + .2, .14], [am + .5, 1]]), look: [0, 0], grin: sm(lt, [[0, .4], [vz, .4], [vz + .3, 1]]), mouthO: 0,
    headTilt: sm(lt, [[0, 0], [vz, 0], [vz + .4, .12], [nt + .4, .12], [nt + .9, 0]]), ear: [-.08, -.08], tail: t * 2.4, tailAmp: .35 });
  CAT3.position.y = J.y * .6 + (top - .06) * J.u;
  R3.poseDog(DOG3, { t: t + 3, x: -.75, z: .45, yaw: .4, scale: .95, hop: hop(lt, [nt + .05], .4) * .35, eyes: 'open', eyeK: sm(lt, [[0, 1], [nt + .3, 1], [nt + .6, .2]]),
    look: [.5, .3], grin: .9, mouthO: 0, tongue: .9, headTilt: Math.sin(t * 1.3) * .06, ear: [-.15, -.15], tail: t * 12, tailAmp: .55 });
  R3.frame(ctx, null, cam, { bg: '#EFE6DA', key: 1.4, hemi: .45, rim: 1.0, noTone: true });
  const kl = pop(lt, am, .45);
  if (kl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 380); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 120, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(vz - .1, vz + .3, lt)); if (ka > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 500, 505, 66, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 815, 525 + dropY, .5, PAL.tang); ctx.restore(); }
} });

END({ bridge: 'שלחו למי שסוחב שקים', lines: ['משלוחים מנתניה לכל השרון', 'מזון וציוד לכלבים וחתולים'] });

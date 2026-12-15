// ============================================================
//  "The pickiest cat in the house... suddenly asks for more?"  ·  3D (R3, three.js)  ·  product: Premio Pillows, beef
//  Open loop: the hook asks WHY, the middle builds (a week of sniffing and walking away, then one small tub he won't leave),
//  the answer comes late (it's the texture: crunchy pillow, soft filling), then the real product + the site's deal (2 for 20 ₪).
//  lt = seconds inside the shot, L.find('word') = when the narrator says it.
// ============================================================
SERIES({ badge: 'מהמדף שלנו', look: 'editorial' });
MEDIA({ tub: 'media/tub.jpg' });

const CAT3 = R3.makeCat(), BOWL3 = R3.makeBowl();
let TUB_ = null; const tubM = () => TUB_ || (TUB_ = R3.makeTub(IMG.tub));
const PIL = R3.makePillow(), PILS = [0, 1, 2, 3, 4].map(() => R3.makePillow());
// a pile of ordinary kibble-treats in the bowl (what he keeps refusing)
const KIB = new R3.T.Group(); { const m = new R3.T.MeshStandardMaterial({ color: '#9A5A2C', roughness: .85 }); const R = rng(4);
  for (let i = 0; i < 26; i++) { const k = R3.sph(.035, m, 12); const a = R() * 6.28, r = R() * .17; k.position.set(Math.cos(a) * r, .1 + R() * .05, Math.sin(a) * r); k.scale.set(1.2, .8, 1); KIB.add(k); } }
const BASE = { pos: [0, 1.15, 7.6], look: [0, .68, 0] };
function bowlAt(x, z) { BOWL3.position.set(x, 0, z); KIB.position.set(x, 0, z); }
function headline(ctx, str, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.5);
  const s = .92 + .08 * easeOut(clamp(k)); ctx.translate(o.x ?? 540, y + (1 - easeOut(clamp(k))) * 24); ctx.scale(s, s);
  text(ctx, str, 0, 0, o.size || 96, { font: o.font || FONT.display, fill: o.col || PAL.ink, shadow: o.shadow, blur: 18, sy: 4 }); ctx.restore();
}
function hand(ctx, str, x, y, k, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 1.6);
  ctx.translate(x, y); ctx.rotate(o.rot ?? -.04); text(ctx, str, 0, 0, o.size || 78, { font: FONT.hand, fill: o.col || PAL.ink, weight: 700 }); ctx.restore();
}
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

// 0 · HOOK — moving from frame 0: Matata hammers an empty bowl with his paw, staring straight at you. "Picky... asks for MORE?"
SHOT(0, { captions: false, tr: 'whip', cues: L => [[0.05, 'tick', .7], [.45, 'tick', .7], [.85, 'tick', .7], [L.find('בררן'), 'boing', .5], [L.find('עוד') - .05, 'whoosh', .5], [L.find('עוד'), 'impact', .8]], draw(ctx, lt, t, L) {
  const br = L.find('בררן'), od = L.find('עוד');
  const cam = angleCam(pushCam(t, lt, { push: .03, shake: 3 }), lt, [[0, 'wide'], [od - .05, 'close']]); cam.z += .22 * (1 - easeOut(inv(0, .6, lt)));
  const tap = Math.max(0, Math.sin(lt * 15.7)) * (lt < od ? 1 : 0);
  bowlAt(.32, .42); R3.show(CAT3, BOWL3);
  BOWL3.rotation.z = tap * .05; BOWL3.position.y = tap * .015;
  R3.poseCat(CAT3, { x: -.18, z: .1, yaw: .18, pawUp: .35 + tap * .45, hop: hop(lt, [od]) * .5, squash: beat(lt, [br, od], .8), tail: t * 5, tailAmp: .5,
    headTilt: lt > od ? -.18 : .12 + .05 * Math.sin(lt * 9), headNod: -.05, ear: lt > od ? [-.15, -.15] : [.2, .2],
    eyes: lt > od ? 'wide' : 'half', look: [0, 0], mouth: lt > od ? 'o' : 'flat', brow: lt > od ? .6 : -.4 });
  R3.frame(ctx, cam, BASE);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'החתול הכי בררן', 540, 372, 100, { fill: PAL.ink });
  const kb = 1 + .07 * hop(lt, [od]); ctx.save(); ctx.translate(540, 508); ctx.scale(kb, kb); text(ctx, 'מבקש עוד?', 0, 0, 138, { fill: PAL.tang }); ctx.restore();
} });

// 1 · a whole week: he sniffs the bowl of ordinary treats... and walks off (turns away on "הולך")
SHOT(1, { tr: 'whip', cues: L => [[L.find('שבוע'), 'tick', .6], [L.find('מריח'), 'pop', .4], [L.find('הולך') - .1, 'whoosh', .6], [L.find('הולך'), 'boing', .5]], draw(ctx, lt, t, L) {
  const sv = L.find('שבוע'), sn = L.find('מריח'), hl = L.find('הולך');
  const cam = angleCam(pushCam(t, lt, { push: .03 }), lt, [[0, 'wide'], [sn - .05, 'low'], [hl - .05, 'dutch']]);
  bowlAt(.3, .5); R3.show(CAT3, BOWL3, KIB); BOWL3.rotation.z = 0; BOWL3.position.y = 0;
  const turn = easeIO(inv(hl - .15, hl + .35, lt)), walk = easeIO(inv(hl + .2, hl + 1.2, lt));
  const sniff = lt > sn && lt < hl ? Math.sin(lt * 30) * .03 : 0;
  R3.poseCat(CAT3, { x: lerp(-.05, -.9, walk), z: .15, yaw: lerp(.5, -1.7, turn), headNod: lt > sn && lt < hl ? .35 + sniff : 0, headTilt: lt > hl ? -.12 : .05,
    squash: beat(lt, [sv, hl], .5), hop: hop(lt, [hl + .25, hl + .65], .3) * .25, tail: t * 2.5, tailAmp: lt > hl ? .15 : .35,
    eyes: lt > hl ? 'half' : (lt > sn ? 'half' : 'open'), mouth: 'flat', brow: lt > hl ? -.5 : 0, ear: lt > hl ? [.35, .35] : [0, 0], look: [.6, -.3] });
  R3.frame(ctx, cam, BASE);
  const days = Math.min(7, 1 + Math.floor(inv(sv, hl, lt) * 6.99));
  hand(ctx, 'יום ' + days + ' מתוך 7', 540, 430, inv(sv - .1, sv + .3, lt), { size: 96, col: PAL.forest });
} });

// 2 · then: one small tub lands. He freezes. Ears up, eyes huge, he won't move from it (low angle, slow push)
SHOT(2, { tr: 'whip', cues: L => [[L.find('שקית') - .1, 'whoosh', .6], [L.find('שקית') + .15, 'impact', .7], [L.find('זז'), 'pop', .9]], draw(ctx, lt, t, L) {
  const sq = L.find('שקית'), zz = L.find('זז');
  const cam = angleCam(pushCam(t, lt, { push: .05, shake: 2 }), lt, [[0, 'wide'], [sq + .1, 'low'], [zz - .05, 'close']]);
  const T = tubM(); const land = inv(sq - .25, sq + .15, lt);
  T.position.set(.45, lerp(2.2, 0, easeIn(land)) , .35); T.rotation.set(0, -.6 + lt * .1, 0);
  R3.show(CAT3, T);
  const s = hit(lt, sq + .15, 10); cam.x += s[0]; cam.y += s[1];
  const lock = lt > sq + .15;
  R3.poseCat(CAT3, { x: -.35, z: .1, yaw: lock ? .75 : -.6, hop: hop(lt, [sq + .2]) * .6, squash: beat(lt, [sq + .15, zz], .8), tail: t * (lock ? 9 : 2), tailAmp: lock ? .55 : .2,
    headTilt: lock ? .15 * Math.sin(lt * 2) : -.1, ear: lock ? [-.25, -.25] : [.3, .3], eyes: lock ? 'wide' : 'half', look: lock ? [.8, -.3] : [-.5, 0], mouth: lt > zz ? 'o' : 'flat', brow: lock ? .7 : -.3 });
  R3.frame(ctx, cam, BASE);
} });

// 3 · THE BUT (dark): a single treat-pillow turning slowly in a spotlight. "The secret isn't the taste."
SHOT(3, { but: true, dark: true, cues: L => [[L.find('הסוד'), 'impact', .5], [L.find('קראנץ') - .02, 'impact', .9], [L.find('קראנץ') + .08, 'tick', .8]], draw(ctx, lt, t, L) {
  const sd = L.find('הסוד'), tm = L.find('קראנץ');
  const cam = angleCam(pushCam(t, lt, { push: .04, shake: 1.5 }), lt, [[0, 'wide'], [tm - .05, 'dutch']]);
  R3.show(PIL); PIL.position.set(0, .95, 2.6); PIL.rotation.set(.5, lt * 1.1, .2); R3.openPillow(PIL, .12 * easeOut(inv(tm, tm + .15, lt))); PIL.scale.setScalar(3.4); { const h = hit(lt, tm, 16); cam.x += h[0]; cam.y += h[1]; }
  R3.frame(ctx, cam, BASE, { bg: '#0F2218', floor: '#3A4A3E', key: 2.4, hemi: .15, rim: 2.2 });
  headline(ctx, 'הקראנץ׳', 470, inv(tm - .15, tm + .2, lt), { size: 124, col: PAL.cream });
} });

// 4 · THE ANSWER: macro on the pillow — it cracks on "פריכה", the soft filling shows on "מילוי"
SHOT(4, { tr: 'cut', cues: L => [[L.find('פריכה') - .02, 'impact', .8], [L.find('פריכה') + .05, 'tick', .7], [L.find('מילוי'), 'pop', .8], [L.find('בפנים'), 'sparkle', .7]], draw(ctx, lt, t, L) {
  const pr = L.find('פריכה'), mi = L.find('מילוי');
  const cam = angleCam(pushCam(t, lt, { push: .03 }), lt, [[0, 'wide'], [pr - .05, 'close'], [mi - .05, 'dutch']]);
  const s = hit(lt, pr, 14); cam.x += s[0]; cam.y += s[1];
  R3.show(PIL, ...PILS);
  PIL.scale.setScalar(3.6); PIL.position.set(0, 1.0, 2.4); PIL.rotation.set(.35, .4 + lt * .25, 0);
  R3.openPillow(PIL, easeOut(inv(pr, pr + .25, lt)) * .55 + easeOut(inv(mi, mi + .4, lt)) * .45);
  PILS.forEach((p, i) => { p.scale.setScalar(1.6); p.position.set(-.9 + i * .45, .1, 1.2 - (i % 2) * .35); p.rotation.set(0, i * 1.3, 0); R3.openPillow(p, 0); });
  R3.frame(ctx, cam, BASE);
  const [fx, fy] = R3.toScreen(0, 1.0, 2.4);
  hand(ctx, 'פריך', fx - 260, fy - 230, inv(pr - .05, pr + .3, lt), { col: PAL.ember, size: 96, rot: -.08 });
  hand(ctx, 'רך', fx + 250, fy - 210, inv(mi, mi + .35, lt), { col: PAL.forest, size: 96, rot: .06 });
} });

// 5 · THE PRODUCT: the real Premio tub (lid = the store's catalog photo) turns to camera; Matata beside it, delighted; the site's deal
SHOT(5, { tr: 'whip', cues: L => [[L.find('פרמיו') - .1, 'whoosh', .6], [L.find('פרמיו'), 'pop', .9], [L.find('בקר'), 'tick', .6], [L.find('שתיים'), 'impact', .9], [L.find('שקל'), 'ding', .7]], draw(ctx, lt, t, L) {
  const pm = L.find('פרמיו'), bk = L.find('בקר'), tw = L.find('שתיים');
  const cam = angleCam(pushCam(t, lt, { push: .025 }), lt, [[0, 'wide'], [tw - .05, 'dutch']]);
  const T = tubM(), up = easeOut(inv(pm - .3, pm + .2, lt));
  T.position.set(.32, .02 + up * .1, .55); T.rotation.set(lerp(0, .62, up), lerp(-1.4, -.25, up) + Math.sin(lt * 1.2) * .04, 0);
  R3.show(CAT3, T, ...PILS.slice(0, 3));
  PILS.slice(0, 3).forEach((p, i) => { p.scale.setScalar(1.4); p.position.set(-.1 + i * .3, .08, 1.05 + (i % 2) * .1); p.rotation.set(0, i * 1.7, 0); R3.openPillow(p, i === 1 ? .6 : 0); });
  R3.poseCat(CAT3, { x: -.45, z: .1, yaw: .45, hop: hop(lt, [pm + .1, tw + .05]) * .55, squash: beat(lt, [pm, bk, tw], .6), tail: t * 7, tailAmp: .5,
    pawUp: lt > bk && lt < tw ? .8 : 0, headTilt: .12 * Math.sin(lt * 4), ear: [-.15, -.15], eyes: lt > tw ? 'happy' : 'wide', mouth: lt > tw ? 'grin' : 'smile', look: [.8, -.2], brow: .3 });
  R3.frame(ctx, cam, BASE);
  headline(ctx, 'פרמיו כריות ממולאות', 360, inv(pm - .2, pm + .15, lt), { size: 92 });
  const kd = inv(tw - .05, tw + .3, lt);
  if (kd > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 500); const sc = .6 + .4 * backOut(clamp(kd)); ctx.scale(sc, sc); ctx.rotate(-.04); ctx.globalAlpha = clamp(kd * 2);
    rrect(ctx, -250, -78, 500, 156, 78); fill(ctx, PAL.sun); text(ctx, '2 ב־20 ₪', 0, 6, 112, { font: FONT.display, fill: PAL.ink }); ctx.restore(); }
} });

// 6 · THE STORE: name, address, a pin drops on Netanya; Matata hugs the tub
SHOT(6, { tr: 'cut', cues: L => [[L.find('מחכה'), 'whoosh', .6], [L.find('מטטה'), 'sparkle', .7], [L.find('נתניה') - .25, 'whoosh', .7], [L.find('נתניה'), 'impact']], draw(ctx, lt, t, L) {
  const kp = L.find('מחכה'), at = L.find('מטטה'), st = L.find('ויצמן'), nt = L.find('נתניה');
  const cam = angleCam(pushCam(t, lt, { push: .035 }), lt, [[0, 'wide'], [nt - .05, 'dutch']]);
  const T = tubM(); T.position.set(.38, .12, .5); T.rotation.set(.62, -.3, 0);
  R3.show(CAT3, T);
  R3.poseCat(CAT3, { x: -.25, z: .2, yaw: .35, hop: hop(lt, [kp + .05, nt + .05]) * .6, squash: beat(lt, [at, nt], .6), tail: t * 6, tailAmp: .5,
    pawUp: lt > at && lt < nt ? .9 : .2, headTilt: Math.sin(lt * 3) * .1, eyes: lt > nt ? 'happy' : 'open', mouth: 'grin', look: [0, 0], ear: [-.1, -.1] });
  R3.frame(ctx, cam, { pos: [0, 1.1, 7.6], look: [0, .6, 0] });
  const kl = pop(lt, at - .3, .5);
  if (kl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 400); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 128, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(st - .1, st + .3, lt)); if (ka > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 520, 530, 64, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 820, 545 + dropY, .5, PAL.tang); ctx.restore(); }
} });

END({ bridge: 'שלחו למי שיש לו חתול בררן', lines: ['חטיפים ומזון לחתולים', '15 שנה בנתניה'] });

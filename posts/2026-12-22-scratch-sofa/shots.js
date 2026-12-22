// ============================================================
//  "Guess... who did THIS?"  ·  3D (R3)  ·  story reel, concept 6 (נחשו מה זה)  ·  22.12.2026
//  Open loop: a scratched sofa arm and Matata's innocent face. Clue: it happens every morning when he wakes.
//  BUT (light change, no grey): he isn't wrecking, he's talking. Answer after 55%: scent glands in the paws, every
//  scratch says "Matata lives here". Tip: a tall scratching post right next to the sofa. Store invite, Netanya.
//  Rules (Liron 18.12): one soft camera move per shot, new framing = cut, faces change over 4-8 frames, blink + breath,
//  jumps with anticipation and landing, no beat() jitter, no angleCam snaps, no whip.
// ============================================================
SERIES({ badge: 'נחשו מה זה', look: 'editorial' });

const CAT3 = R3.makeCat(), SOFA = R3.makeSofa(), POST = R3.makeScratcher();
const EVID = R3.sph(.06, R3.M.filling, 16); EVID.scale.set(1.3, .9, 1.1);   // the evidence: a stuffing tuft stuck on his paw
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const sm = (lt, keys) => kf(lt, keys, easeIO);                    // every face/limb channel goes through keyframes, never a 1-frame switch
const camAt = (lt, a, b, dur, fov) => { const u = easeIO(clamp(lt / dur)); return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], u)), look: a.look.map((v, i) => lerp(v, b.look[i], u)), fov }; };
// a jump: crouch (prep) -> stretch + arc -> squash on landing -> settle. returns {u: 0..1 travel, y, sq}
function jump(lt, a, d = .42) {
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
function scribble(ctx, pts, k, col = PAL.tang, lw = 9) {      // a hand-drawn line that draws itself (k 0..1)
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); rem -= seg[i - 1]; }
  ctx.stroke(); ctx.restore();
}
function arrowHand(ctx, x1, y1, x2, y2, k, col = PAL.tang) {   // curved hand arrow
  const mx = (x1 + x2) / 2 + (y2 - y1) * .25, my = (y1 + y2) / 2 - (x2 - x1) * .25, P = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20; P.push([(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2]); }
  scribble(ctx, P, inv(0, .75, k), col, 11);
  const kh = inv(.75, 1, k); if (kh > 0) { const a = Math.atan2(y2 - P[18][1], x2 - P[18][0]);
    scribble(ctx, [[x2 - 46 * Math.cos(a - .5), y2 - 46 * Math.sin(a - .5)], [x2, y2], [x2 - 46 * Math.cos(a + .5), y2 - 46 * Math.sin(a + .5)]], kh, col, 11); }
}
function fluffFall(lt, t0, base) {      // stuffing tufts drift down with a little sway
  SOFA.userData.fluff.forEach((f, i) => { const d = Math.max(0, lt - t0 - i * .35); f.position.set(base[i][0] + Math.sin(d * 3 + i) * .03, Math.max(.06 - .52 + base[i][1], base[i][1] - d * d * .35 - d * .05), base[i][2] + d * .08); f.rotation.z = d * (i % 2 ? 1 : -1); });
}
const FL = SOFA.userData.fluff.map(f => [f.position.x, f.position.y, f.position.z]);
SOFA.position.set(0, 0, 0); POST.position.set(-1.95, 0, .15);
const WARM = { bg: '#F3DFC6', key: 1.25, rim: 1.0, noTone: true };

// 0 · HOOK, frame 0 = an event: a stuffing tuft already falling past the torn arm, Matata's big face beside it, eye contact,
//     one paw still up, claws "out". Slow dolly in. "Guess... who did THIS?"
SHOT(0, { captions: false, cues: L => [[.05, 'pop', .5], [L.find('זה') - .02, 'impact', .7]], draw(ctx, lt, t, L) {
  const zh = L.find('זה');
  const cam = camAt(lt, { pos: [2.2, 1.05, 4.3], look: [1.45, .8, .3] }, { pos: [2.12, 1.03, 3.95], look: [1.45, .82, .3] }, 2.6, 30);
  R3.show(SOFA, CAT3, EVID);
  fluffFall(lt + .55, 0, FL);
  R3.poseCat(CAT3, { t, x: 1.78, z: .72, yaw: -.32, scale: 1.0,
    pawUp: sm(lt, [[0, 0], [zh - .25, 0], [zh + .05, .95], [zh + .9, .95], [zh + 1.3, .35]]),   // 'who, me?' paw down... then the paw with the tuft comes up on THIS
    eyes: 'open', eyeK: sm(lt, [[0, 1.18], [zh - .1, 1.18], [zh + .12, .62], [zh + .9, .7]]),     // big innocent eyes -> a guilty half-squint on "THIS"
    look: sm(lt, [[0, [-.2, 0]], [zh - .15, [-.2, 0]], [zh + .1, [-.9, -.3]], [zh + .7, [0, 0]]]),
    brow: sm(lt, [[0, .5], [zh, .5], [zh + .15, -.3]]), mouthO: 0, grin: sm(lt, [[zh, 0], [zh + .2, .8]]),
    headTilt: sm(lt, [[0, .12], [zh + .1, -.14]]), headYaw: sm(lt, [[0, 0], [zh, 0], [zh + .2, -.25], [zh + .9, 0]]),
    ear: [sm(lt, [[0, -.1], [zh + .1, .25]]), sm(lt, [[0, -.1], [zh + .1, .25]])], tail: t * 2.2, tailAmp: .28 });
  CAT3.updateMatrixWorld(true); const pp = CAT3.userData.legs[1].localToWorld(new R3.T.Vector3(0, -.3, .06)); EVID.position.copy(pp);
  EVID.scale.setScalar(.001 + 1.1 * easeOut(inv(zh - .2, zh + .1, lt))); EVID.rotation.z = lt * .6;
  R3.frame(ctx, null, cam, WARM);
  const [dx, dy] = R3.toScreen(1.28, .6, .55);
  headline(ctx, 'נחשו מי עשה את זה?', 380, 1, { size: 104 });
  arrowHand(ctx, 300, 520, dx - 40, dy - 70, inv(.0, .9, lt + .3));
} });

// 1 · CLUE: wide, morning light. He sleeps on the seat, wakes on "בוקר" (eyes open over 8 frames), yawns, stretches, then rears up
//     against the arm and scratches. The scratching post stands ignored on the left (product hint, 5-8 s).
SHOT(1, { cues: L => [[L.find('בוקר') - .1, 'sparkle', .5], [L.find('מתעורר'), 'boing', .4], [L.find('מתעורר') + .55, 'scratch', .35]], draw(ctx, lt, t, L) {
  const bq = L.find('בוקר'), mt = L.find('מתעורר'), end = L.le + .4;
  const cam = camAt(lt, { pos: [-.4, 1.12, 6.6], look: [.2, .78, 0] }, { pos: [-.1, 1.1, 6.1], look: [.35, .8, 0] }, end + .6, 30);
  R3.show(SOFA, CAT3, POST);
  fluffFall(-9, 0, FL);
  const wake = sm(lt, [[0, 0], [bq, 0], [bq + .3, 1]]), yawn = sm(lt, [[bq + .2, 0], [bq + .45, 1], [bq + 1.0, 1], [bq + 1.3, 0]]);
  const str = sm(lt, [[mt - .5, 0], [mt - .1, 1], [mt + .3, 0]]), rear = 0, reach = sm(lt, [[mt + .2, 0], [mt + .5, 1]]);
  const scr = lt > mt + .55 ? Math.sin((lt - mt - .55) * 15) : 0;
  R3.poseCat(CAT3, { t, x: sm(lt, [[0, .7], [mt + .15, .7], [mt + .5, .82]]), z: .12, y: 0, yaw: sm(lt, [[0, .5], [mt, .5], [mt + .45, 1.25]]), scale: .8,
    squash: sm(lt, [[0, .9], [bq, .9], [bq + .4, 0]]) , stretch: str, rear,
    eyes: 'open', eyeK: sm(lt, [[0, .08], [bq, .08], [bq + .27, 1]]) * (1 - .55 * yawn), mouthO: yawn, grin: reach * .6,
    pawUp: reach * (.85 + .25 * scr), pawUpL: sm(lt, [[mt - .5, 0], [mt - .1, .9], [mt + .3, 0]]),
    headTilt: sm(lt, [[0, .25], [bq + .3, .25], [bq + .6, 0]]), headNod: sm(lt, [[0, .35], [bq + .2, .35], [bq + .5, -.1], [bq + 1.1, 0]]),
    ear: [.05 * wake, .05 * wake], look: [0, 0], tail: t * 1.6, tailAmp: .18 + .2 * wake });
  CAT3.position.y += .6;                        // he lives on the seat
  if (scr) SOFA.userData.dmg.position.x = 1.28 + Math.sin(lt * 40) * .003; else SOFA.userData.dmg.position.x = 1.28;
  POST.userData.pom.rotation.z = Math.sin(t * 1.7) * .08;
  R3.frame(ctx, null, cam, { bg: '#F6E4CA', key: 1.35, rim: .9, noTone: true });
  // morning: a soft warm window glow from the left
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(80, 300, 40, 80, 300, 900); g.addColorStop(0, 'rgba(255,214,150,.42)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  const [hx, hy] = R3.toScreen(.75, 1.55, .1);
  hand(ctx, 'כל בוקר', hx - 40, hy - 70, inv(bq - .05, bq + .3, lt), { col: PAL.ember, size: 96, rot: -.06 });
} });

// 2 · THE BUT: the room goes dark, one warm spot from above, the sofa falls away into shadow. He sits, calm, and gives a slow blink.
SHOT(2, { but: true, dark: true, cues: L => [[L.find('הורס'), 'tick', .5], [L.find('מדבר') - .05, 'sparkle', .6]], draw(ctx, lt, t, L) {
  const hr = L.find('הורס'), md = L.find('מדבר');
  const cam = camAt(lt, { pos: [.2, 1.1, 5.0], look: [.2, .78, .6] }, { pos: [.2, 1.08, 4.45], look: [.2, .8, .6] }, L.le + .8, 28);
  R3.show(SOFA, CAT3);
  const dim = sm(lt, [[0, 0], [.45, 1]]);
  R3.poseCat(CAT3, { t: t + 7, x: .2, z: .7, yaw: 0, scale: 1.0, eyes: 'open',
    eyeK: sm(lt, [[0, 1], [md - .35, 1], [md - .1, .12], [md + .35, .12], [md + .65, .95]]),      // the slow blink = "I trust you"
    look: [0, 0], brow: sm(lt, [[0, .1], [hr, .1], [hr + .2, .45]]), mouthO: 0, grin: sm(lt, [[md, 0], [md + .4, .5]]),
    headTilt: sm(lt, [[0, 0], [hr, 0], [hr + .35, .16], [md + .2, .16], [md + .7, 0]]), ear: [sm(lt, [[0, .25], [.5, 0]]), sm(lt, [[0, .25], [.5, 0]])], tail: t * 1.2, tailAmp: .2 });
  R3.frame(ctx, null, cam, { bg: '#1E2A20', key: lerp(1.25, 2.2, dim), hemi: lerp(.32, .06, dim), rim: lerp(1.0, 2.4, dim), noTone: true });
  // the spot: darken everything outside a soft pool of light around him
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const [cx, cy] = R3.toScreen(.2, .62, .7);
  const g = ctx.createRadialGradient(cx, cy, 260, cx, cy, 900); g.addColorStop(0, 'rgba(10,22,15,0)'); g.addColorStop(1, `rgba(10,22,15,${(.82 * dim).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
} });

// 3 · THE ANSWER: profile, he rears up against the sofa arm. Scent glows from his paw pads into the scratch marks,
//     and on "כאן גר מטטה" the marks become a handwritten signature.
SHOT(3, { cues: L => [[L.find('בלוטות') - .05, 'sparkle', .7], [L.find('שריטה'), 'scratch', .45], [L.find('גר') - .05, 'pop', .7]], draw(ctx, lt, t, L) {
  const bl = L.find('בלוטות'), sr = L.find('שריטה'), gr = L.find('גר'), end = L.le + .4;
  const cam = camAt(lt, { pos: [3.35, 1.3, 5.4], look: [1.45, .8, .35] }, { pos: [3.1, 1.28, 5.1], look: [1.45, .82, .35] }, end + .6, 30);
  R3.show(SOFA, CAT3);
  const reach = sm(lt, [[0, .3], [.4, .95]]), scr = lt > sr - .2 && lt < gr + .5 ? Math.sin((lt - sr) * 12) : Math.sin(lt * 3) * .3;
  R3.poseCat(CAT3, { t: t + 3, x: 1.78, z: .62, yaw: -Math.PI / 2 + .7, scale: 1.0,
    pawUp: reach * (.85 + .25 * scr), pawUpL: 0,
    eyes: 'open', eyeK: sm(lt, [[0, 1], [gr, 1], [gr + .25, .2]]), look: sm(lt, [[0, [0, 0]], [bl, [0, 0]], [bl + .25, [-.6, -.4]], [sr, [0, 0]]]),
    headYaw: sm(lt, [[0, -.1], [gr - .3, -.1], [gr + .1, .45]]), grin: sm(lt, [[gr, 0], [gr + .3, 1]]), mouthO: 0, ear: [-.05, -.05], tail: t * 3, tailAmp: .3 });
  R3.frame(ctx, null, cam, WARM);
  CAT3.updateMatrixWorld(true); const pw = CAT3.userData.legs[1].localToWorld(new R3.T.Vector3(0, -.25, .03));
  const [px, py] = R3.toScreen(pw.x, pw.y, pw.z), [mx, my] = R3.toScreen(1.42, .62, .45);
  // paw-pad scent: three soft glowing dots that drift from the paw into the fabric
  const ks = inv(bl - .1, bl + .5, lt);
  if (ks > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 7; i++) { const ph = ((lt - bl) * .7 + i / 7) % 1, x = lerp(px, mx, ph) + Math.sin(ph * 6 + i) * 18, y = lerp(py, my, ph) - Math.sin(ph * Math.PI) * 40;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, 26); gg.addColorStop(0, `rgba(255,200,61,${(.9 * ks).toFixed(3)})`); gg.addColorStop(1, 'rgba(255,200,61,0)'); ctx.fillStyle = gg; ctx.fillRect(x - 30, y - 30, 60, 60); }
    ctx.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(ks * 1.5) * (1 - inv(gr - .3, gr, lt)); ctx.strokeStyle = PAL.sun; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px, py, 70 + 6 * Math.sin(lt * 5), 0, TAU * easeOut(ks)); ctx.stroke(); ctx.restore(); }
  // the signature: the scratch marks turn into handwriting
  const kg = inv(gr - .05, gr + .55, lt);
  if (kg > 0) { hand(ctx, 'כאן גר מטטה', 330, 470, kg, { col: PAL.ember, size: 124, rot: -.07 });
    scribble(ctx, [[560, 545], [420, 556], [250, 542], [110, 556]], inv(.4, 1, kg), PAL.ember, 8);
    arrowHand(ctx, 300, 580, mx - 30, my - 50, inv(.2, 1, kg), PAL.ember); }
} });

// 4 · THE TIP (hero): the scratching post lands right beside the sofa (prep, touch, two soft bounces), long lens, slow orbit.
//     He rears onto it instead of the sofa and stretches full length.
SHOT(4, { cues: L => [[L.find('עמוד') - .18, 'whoosh', .5], [L.find('עמוד') + .05, 'impact', .8], [L.find('ליד') + .1, 'scratch', .35], [L.find('הספה'), 'sparkle', .6]], draw(ctx, lt, t, L) {
  const am = L.find('עמוד'), ly = L.find('ליד'), sp = L.find('הספה');
  const orbit = lerp(-.12, .14, easeIO(clamp(lt / (L.le + 1)))), R = 11.5;
  const cam = { pos: [1.85 + Math.sin(orbit) * R, 1.6, .3 + Math.cos(orbit) * R], look: [1.75, .74, .45], fov: 17 };
  R3.show(SOFA, CAT3, POST);
  // landing: falls in, touches at am, bounces twice and settles
  const fall = inv(am - .32, am, lt), b1 = inv(am, am + .26, lt), b2 = inv(am + .26, am + .42, lt);
  const py = lt < am ? lerp(2.6, 0, easeIn(fall)) : (b1 < 1 ? Math.sin(b1 * Math.PI) * .12 : Math.sin(b2 * Math.PI) * .035);
  const psq = lt >= am && lt < am + .12 ? Math.sin(inv(am, am + .12, lt) * Math.PI) : 0;
  POST.position.set(1.6, py, .7); POST.scale.set(1 + psq * .06, 1 - psq * .08, 1 + psq * .06); POST.rotation.y = .4;
  POST.userData.pom.rotation.z = Math.sin(lt * 5) * .25 * Math.exp(-Math.max(0, lt - am) * 1.2) + Math.sin(t * 1.7) * .05;
  const rear = 0, reach = sm(lt, [[0, 0], [ly - .1, 0], [ly + .3, 1]]), scr = lt > ly + .3 ? Math.sin((lt - ly - .3) * 12) : 0;
  R3.poseCat(CAT3, { t: t + 5, x: sm(lt, [[0, 2.2], [ly - .1, 2.2], [ly + .3, 2.05]]), z: 1.0, yaw: -Math.PI / 2 + .15, scale: .85,
    pawUp: reach * (.85 + .25 * scr), pawUpL: 0, eyes: 'open',
    eyeK: sm(lt, [[0, 1], [am, 1], [am + .15, 1.2], [ly, 1.2], [ly + .3, 1], [sp, 1], [sp + .25, .2]]), look: sm(lt, [[0, [0, .3]], [am, [0, .3]], [am + .2, [-.6, .6]], [ly, [0, 0]]]),
    grin: sm(lt, [[sp, .2], [sp + .3, 1]]), mouthO: sm(lt, [[am, 0], [am + .1, .7], [am + .5, 0]]), ear: [sm(lt, [[am, 0], [am + .1, .3], [am + .6, 0]]), sm(lt, [[am, 0], [am + .1, .3], [am + .6, 0]])],
    tail: t * 3, tailAmp: .35 });
  R3.frame(ctx, null, cam, WARM);
  headline(ctx, 'עמוד גירוד גבוה', 360, inv(am - .1, am + .25, lt), { size: 108, col: PAL.forest });
  headline(ctx, 'ממש ליד הספה', 480, inv(ly - .1, ly + .25, lt), { size: 84, col: PAL.tang });
} });

// 5 · THE STORE: he hops up onto the post's top (prep, arc, landing), settles, happy. Name, street and a pin on Netanya.
SHOT(5, { cues: L => [[L.find('המדף') - .2, 'boing', .5], [L.find('קפצו'), 'pop', .5], [L.find('נתניה') - .25, 'whoosh', .5], [L.find('נתניה'), 'impact', .7], [L.find('מטטה'), 'sparkle', .7]], draw(ctx, lt, t, L) {
  const md = L.find('המדף'), kp = L.find('קפצו'), vz = L.find('לוויצמן'), nt = L.find('נתניה'), am = L.find('מטטה');
  const cam = camAt(lt, { pos: [1.4, 1.75, 7.6], look: [1.4, 1.72, .3] }, { pos: [1.4, 1.75, 7.1], look: [1.4, 1.72, .3] }, L.le + 2, 30);
  R3.show(SOFA, CAT3, POST);
  POST.position.set(1.6, 0, .7); POST.scale.setScalar(1); POST.rotation.y = .4; POST.userData.pom.rotation.z = Math.sin(t * 1.7) * .08;
  const J = jump(lt, md - .1, .45), top = POST.userData.top;
  R3.poseCat(CAT3, { t: t + 9, x: lerp(2.25, 1.6, J.u), z: lerp(1.1, .7, J.u), yaw: sm(lt, [[0, .9], [md + .3, .9], [md + .7, -.25]]), scale: .78, squash: J.sq,
    eyes: 'open', eyeK: sm(lt, [[0, 1], [nt, 1], [nt + .25, .14]]), look: [0, 0], grin: sm(lt, [[0, .4], [kp, .4], [kp + .3, 1]]), mouthO: 0,
    headTilt: sm(lt, [[0, 0], [vz, 0], [vz + .4, .12], [nt + .4, .12], [nt + .9, 0]]), ear: [-.08, -.08], tail: t * 2.4, tailAmp: .35 });
  CAT3.position.y = J.y * .55 + top * J.u;
  R3.frame(ctx, null, cam, WARM);
  const kl = pop(lt, kp - .2, .45);
  if (kl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 380); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 120, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(vz - .1, vz + .3, lt)); if (ka > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 500, 505, 66, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 815, 525 + dropY, .5, PAL.tang); ctx.restore(); }
} });

END({ bridge: 'שלחו למי שיש לו ספה כזו', lines: ['משטחי גירוד לחתולים', 'משלוח חינם מעל 250 ₪'] });

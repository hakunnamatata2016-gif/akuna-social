// ============================================================
//  "Hauling a food bag in the RAIN?"  ·  3D (R3 + MATATA)  ·  store ad: home delivery from Netanya across the Sharon  ·  24.12.2026, v2
//  v2 (Liron 24.12): rebuilt on the articulated Matata (story/engine/web/matata.js) and references/animation-masterclass.md:
//  he walks on four planted feet, the spine squashes at constant volume, tail / ears / bandana follow on springs, eyes dart in 3 frames,
//  the head leads the body. The product is a real gusseted bag with the full rectified label from the store's own catalog photo.
//  Rules (Liron 18.12): one soft camera move per shot, new framing = cut, no grey, no whip, no flash.
// ============================================================
SERIES({ badge: 'משלוח עד הבית', look: 'editorial' });
MEDIA({ front: 'media/bag_front.jpg', side: 'media/bag_side.jpg' });

const T3 = R3.T, MT = MATATA.make(), DOG3 = MATATA.linearize(R3.makeDog()), WIN = R3.makeWindow(), BOWL3 = MATATA.linearize(R3.makeBowl()), RUG = MATATA.room();
let BAG_ = null, BOX_ = null; const bagM = () => BAG_ || (BAG_ = MATATA.makeBag(IMG.front, IMG.side)), boxM = () => BOX_ || (BOX_ = MATATA.makeBox(IMG.emblem));
const win = (x, y, k) => { WIN.position.set(x, y, -3.7); WIN.scale.setScalar(k); }; const HAPPY = { lid: .16, lo: 1 };
const sm = (lt, keys) => kf(lt, keys, u => u * u * (3 - 2 * u)), dart = MATATA.dart;
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const camAt = (lt, a, b, dur, fov) => { const u = easeIO(clamp(lt / dur)); return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], u)), look: a.look.map((v, i) => lerp(v, b.look[i], u)), fov }; };
const PI2 = Math.PI / 2;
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
// a generic chat on a phone (not any app's UI): header with the store name, two bubbles
function phone(ctx, k, kMsg, kReply, t) {
  if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const x = 40, y = 330 + (1 - easeOut(k)) * 1000, w = 380, h = 560; ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-.05 * easeOut(k)); ctx.translate(-(x + w / 2), -(y + h / 2));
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
const HOME = { bg: '#C9BDAE', wall: '#A8957F', key: .92, hemi: .26, rim: .7, noTone: true };
const WARM = { bg: '#D8BE9C', wall: '#B8966C', key: 1.0, hemi: .26, rim: .75, noTone: true };
const bagAt = (x, y, z, s, ry = 0, rz = 0) => { const B = bagM(); B.position.set(x, y, z); B.rotation.set(0, ry, rz, 'ZYX'); B.scale.setScalar(s); B.visible = true; return B; };

// 0 · HOOK: frame 0 = mid-shove, both front paws on the bag, hind feet digging in. On "גשם": eyes first, then the head. "Really?"
SHOT(0, { captions: false, dark: true, cues: L => [[.03, 'whoosh', .45], [.35, 'tick', .4], [L.find('גשם') - .02, 'impact', .7]], draw(ctx, lt, t, L) {
  const gs = L.find('גשם'), bx = u => -.40 - .11 * sm(u, [[0, 0], [.34, .55], [.5, .5], [.85, 1], [1, .97]]);
  const B = bagAt(bx(lt), 0, -.02, 1.12, .42, -.03 * Math.max(0, Math.sin(lt * 7)) * (lt < gs ? 1 : 0)); win(.62, 1.9, 2.5); WIN.userData.draw(t); R3.show(WIN, RUG, B, MT.g);
  const paw = (y, z) => u => ({ k: 1, p: [bx(u) + .33, y, z], pitch: -1.25, arc: 0 });
  MT.play('s0', 2.4, lt, { S: 1, seed: 5, path: [[0, .43, .16], [.34, .36, .16], [.5, .36, .16], [.85, .31, .16]], yaw: -1.22, rear: .62, cycle: .46,
    crouch: u => sm(u, [[0, .25], [.3, .05], [.5, .3], [.85, .05], [gs + .3, .15]]), paw: { R: paw(.5, .2), L: paw(.42, .33) },
    head: u => [sm(u, [[0, .35], [gs - .12, .35], [gs + .16, 1.12]]), sm(u, [[0, .16], [.3, .04], [.5, .16], [gs - .1, .1], [gs + .16, -.02]]), sm(u, [[0, 0], [gs, 0], [gs + .3, .13]])],
    look: u => dart(u, [[0, -.5, -.1], [gs - .16, .95, .05], [gs + .1, .1, 0]]), lid: u => sm(u, [[0, .48], [gs - .16, .48], [gs - .02, 0]]), lidLo: u => sm(u, [[0, .35], [gs - .1, 0]]), wide: u => sm(u, [[gs - .1, 0], [gs + .08, 1]]),
    brow: u => sm(u, [[0, -.8], [gs - .12, -.8], [gs + .08, .8]]), mouthO: u => sm(u, [[0, 0], [gs, 0], [gs + .12, .55]]), grin: 0, ears: u => { const e = sm(u, [[0, .5], [gs, .5], [gs + .12, -.1]]); return [e, e]; }, tailE: .75, tailC: .1, tailSway: .35, tailHz: 1.3, blink: false });
  R3.frame(ctx, null, camAt(lt, { pos: [.32, 1.02, 4.35], look: [-.13, .74, 0] }, { pos: [.28, 1.0, 4.1], look: [-.14, .76, 0] }, 2.4, 30), HOME);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const tg = ctx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(18,34,46,.72)'); tg.addColorStop(.6, 'rgba(18,34,46,.5)'); tg.addColorStop(1, 'rgba(18,34,46,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 620); ctx.restore();
  headline(ctx, 'סוחבים שק בגשם?', 372, 1, { size: 112, col: PAL.paper, shadow: 'rgba(12,28,38,.55)' });
} });

// 1 · ESCALATION: he trudges with the bag on his back; the dog waits at an empty bowl. On "גב" his legs give way (splat, constant volume).
SHOT(1, { cues: L => [[L.find('כבד'), 'impact', .5], [L.find('רעב') - .05, 'boing', .45], [L.find('גב') - .05, 'whoosh', .4], [L.find('גב') + .16, 'impact', .75], [L.find('מתלונן'), 'pop', .5]], draw(ctx, lt, t, L) {
  const ra = L.find('רעב'), gb = L.find('גב'), mt = L.find('מתלונן');
  const cx = u => sm(u, [[0, -.30], [gb, .06]]), fall = sm(lt, [[gb - .02, 0], [gb + .2, 1.08], [gb + .32, .96], [gb + .44, 1]]), heave = lt < gb ? .03 * Math.sin(lt * 10) : 0;
  const B = bagAt(cx(lt) - .80, .02, -.06, 1.12, .1, -(.74 + heave + fall * .44)); win(1.0, 1.42, .8); WIN.userData.draw(t); R3.show(WIN, RUG, B, MT.g, DOG3, BOWL3); BOWL3.position.set(.93, .01, -.28); BOWL3.scale.setScalar(.8);
  MT.play('s1', 4.6, lt, { S: .92, seed: 8, path: [[0, -.30, .1], [gb, .06, .1]], cycle: .56, yaw: 1.12, crouch: u => sm(u, [[0, .32], [gb - .02, .32], [gb + .16, 1.75], [gb + .5, 1.55]]), splay: u => sm(u, [[gb - .3, 0], [gb, 1]]),
    head: u => [sm(u, [[0, 0], [mt - .15, 0], [mt + .2, -.85]]), sm(u, [[0, .3], [gb, .3], [gb + .15, .42], [mt - .1, .3], [mt + .2, -.05]]) + (u < gb ? .05 * Math.sin(u * 11) : 0), sm(u, [[mt, 0], [mt + .35, -.12]])],
    look: u => dart(u, [[0, .1, -.6], [ra, .5, .2], [gb, 0, -.3], [mt - .18, -.95, .1], [mt + .1, 0, 0]]), lid: u => sm(u, [[0, .42], [gb - .02, .42], [gb + .1, .96], [mt - .2, .96], [mt, .34]]), lidLo: u => sm(u, [[0, .2], [gb, .2], [gb + .1, .7], [mt - .2, .7], [mt, 0]]),
    brow: u => sm(u, [[0, -.7], [mt - .1, -.7], [mt + .15, .75]]), mouthO: u => sm(u, [[0, 0], [gb, 0], [gb + .1, .85], [gb + .5, .1], [mt + .1, .1], [mt + .25, .45]]), grin: 0, ears: u => { const e = sm(u, [[0, .45], [gb, .45], [gb + .12, .85], [mt, .6]]); return [e, e]; },
    tailE: u => sm(u, [[0, .15], [gb, .15], [gb + .15, 1.2], [gb + .6, -.1]]), tailC: .05, tailSway: .3, tailHz: 1.1 });
  const dh = hop(lt, [ra - .05], .4);
  R3.poseDog(DOG3, { t: t + 4, x: 1.0, z: -.95, yaw: -.4, scale: .74, hop: dh * .3, headDrop: sm(lt, [[0, 0], [ra + .3, 0], [ra + .55, .3], [gb, .3], [gb + .25, 0]]), look: dart(lt, [[0, -.7, -.2], [ra + .3, -.4, -.9], [gb + .06, -.9, -.4]]),
    eyes: 'open', eyeK: sm(lt, [[0, 1.05], [gb + .05, 1.05], [gb + .25, 1.22]]), brow: sm(lt, [[0, .5], [gb, .5], [gb + .3, .9]]), mouthO: 0, grin: .3, tongue: lt < gb ? .7 : 0, headTilt: sm(lt, [[0, .16], [ra, .16], [ra + .4, -.12]]), ear: [-.15, -.15], tail: t * 9, tailAmp: .4 });
  R3.frame(ctx, null, camAt(lt, { pos: [-.05, 1.2, 7.9], look: [-.02, .62, 0] }, { pos: [-.02, 1.16, 7.3], look: [.0, .62, 0] }, L.le + .8, 30), HOME);
  const [hx, hy] = R3.toScreen(.42, .95, .3); hand(ctx, 'אוף...', hx + 10, hy - 70, inv(mt - .05, mt + .3, lt), { col: PAL.ember, size: 104, rot: .06 });
} });

// 2 · THE BUT: lights down, one warm spot. He thinks (eyes up, head follows), and gets it on "לסחוב".
SHOT(2, { but: true, dark: true, cues: L => [[L.find('רגע'), 'tick', .5], [L.find('לסחוב') - .05, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const rg = L.find('רגע'), ls = L.find('לסחוב'), dim = sm(lt, [[0, .35], [.45, 1]]);
  const B = bagAt(-.62, 0, -.45, 1.15, .32); R3.show(RUG, B, MT.g);
  MT.play('s2', 2.8, lt, { S: 1.05, seed: 11, sit: 1, x: .2, z: .45, yaw: -.12, blink: true,
    head: u => [sm(u, [[0, -.35], [rg - .05, -.35], [rg + .22, .3], [ls - .1, .3], [ls + .14, .08]]), sm(u, [[0, .16], [rg, .16], [rg + .25, -.2], [ls - .12, -.2], [ls, .1], [ls + .2, -.04]]), sm(u, [[0, 0], [rg, 0], [rg + .35, .2], [ls, .2], [ls + .25, -.05]])],
    look: u => dart(u, [[0, -.8, -.4], [rg - .1, .8, .8], [rg + .5, .4, 1], [ls - .16, 0, 0]]), lid: u => sm(u, [[0, .42], [rg - .08, .42], [rg + .08, .1], [ls - .1, .2], [ls + .06, 0]]), wide: u => sm(u, [[ls - .06, 0], [ls + .1, 1]]), lidLo: u => sm(u, [[ls + .2, 0], [ls + .5, .35]]),
    brow: u => sm(u, [[0, -.4], [rg, -.4], [rg + .2, .3], [ls - .05, .1], [ls + .12, 1]]), grin: u => sm(u, [[ls, .1], [ls + .3, 1.2]]), ears: u => [sm(u, [[0, .4], [rg, .4], [rg + .15, -.15]]), sm(u, [[0, .4], [rg + .08, .4], [rg + .25, -.1]])],
    tailE: u => sm(u, [[0, .1], [ls - .05, .1], [ls + .12, 1.25]]), tailC: u => sm(u, [[0, .02], [ls, .02], [ls + .3, .12]]), tailSway: .35, tailHz: 1 });
  R3.frame(ctx, null, camAt(lt, { pos: [.1, 1.02, 4.7], look: [.06, .66, .3] }, { pos: [.12, 1.0, 4.25], look: [.08, .68, .3] }, L.le + .8, 30), { bg: '#1A241C', wall: '#26332A', key: lerp(.9, 1.35, dim), hemi: lerp(.2, .04, dim), rim: lerp(.9, 1.9, dim), noTone: true });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const [cx, cy] = R3.toScreen(.2, .62, .5); const g = ctx.createRadialGradient(cx, cy, 300, cx, cy, 950); g.addColorStop(0, 'rgba(8,18,12,0)'); g.addColorStop(1, `rgba(8,18,12,${(.86 * dim).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  const ks = inv(ls - .02, ls + .35, lt); if (ks > 0) { const [hx, hy] = R3.toScreen(.46, 1.28, .5); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    sparkle(ctx, hx + 40, hy - 70, 48 * easeOut(ks) * (1 + .06 * Math.sin(lt * 6)), 1, PAL.sun); sparkle(ctx, hx + 110, hy, 22 * easeOut(inv(.3, 1, ks)), 1, PAL.sun); ctx.restore(); }
} });

// 3 · THE SERVICE: the message goes out, he walks in to look, the bag lands at home; he springs back in surprise, then sits, delighted.
SHOT(3, { cues: L => [[L.find('וואטסאפ') - .1, 'whoosh', .5], [L.find('וואטסאפ') + .1, 'pop', .6], [L.find('מביאים'), 'ding', .5], [L.find('הבית') - .02, 'impact', .8], [L.find('שרון'), 'sparkle', .6]], draw(ctx, lt, t, L) {
  const wa = L.find('וואטסאפ'), mb = L.find('מביאים'), hb = L.find('הבית'), sr = L.find('שרון');
  const fallK = inv(hb - .34, hb, lt), b1 = inv(hb, hb + .22, lt), y = lt < hb ? lerp(2.9, 0, fallK * fallK) : Math.sin(b1 * Math.PI) * .06, q = lt >= hb && lt < hb + .16 ? Math.sin(inv(hb, hb + .16, lt) * Math.PI) : 0, st = lt < hb ? .04 * fallK : -.07 * q;
  const B = bagAt(.12, y, .05, 1.12, -.1 + .05 * Math.sin(lt)); B.scale.set(1.12 / Math.sqrt(1 + st), 1.12 * (1 + st), 1.12 / Math.sqrt(1 + st)); B.visible = lt > hb - .34; R3.show(RUG, B, MT.g, DOG3);
  MT.play('s3', 4.9, lt, { S: .84, seed: 4, path: [[0, 1.55, .4], [1.35, .82, .4]], jumps: [{ t: hb + .1, d: .3, prep: .1, to: [.9, .42], y: 0, h: .16 }], cycle: .5, yaw: u => sm(u, [[0, -1.45], [1.1, -1.35], [1.6, -.75]]), sit: u => sm(u, [[1.25, 0], [1.6, 1], [hb + .02, 1], [hb + .1, .35], [hb + .42, .35], [hb + .8, 1]]),
    head: u => [sm(u, [[0, .5], [.9, .5], [1.2, -.2], [hb + .5, -.2], [hb + .8, .55]]), sm(u, [[0, 0], [wa, 0], [wa + .25, -.2], [hb - .3, -.24], [hb - .02, .12], [hb + .3, -.05]]), sm(u, [[0, 0], [sr, 0], [sr + .35, .16]])],
    look: u => dart(u, [[0, 0, 0], [wa - .15, -.9, .8], [hb - .28, -.7, 1], [hb - .06, -.8, -.4], [hb + .6, 0, 0]]), wide: u => sm(u, [[hb - .1, 0], [hb + .04, 1], [hb + .7, .2]]), lidLo: u => sm(u, [[sr, 0], [sr + .2, HAPPY.lo]]), lid: u => sm(u, [[sr, 0], [sr + .2, HAPPY.lid]]), brow: u => sm(u, [[0, .2], [hb - .05, .2], [hb + .06, 1], [sr, .5]]),
    mouthO: u => sm(u, [[hb - .02, 0], [hb + .08, .9], [hb + .45, 0]]), grin: u => sm(u, [[0, .4], [hb + .4, .4], [hb + .7, 1.2]]), ears: u => { const e = sm(u, [[0, -.05], [hb, -.05], [hb + .08, .55], [hb + .5, -.1]]); return [e, e]; }, tailE: u => sm(u, [[0, 1.15], [hb, .9], [hb + .1, 1.5], [hb + .9, 1.1]]), tailC: .1, tailSway: .35,
    paw: { R: u => ({ k: sm(u, [[sr - .05, 0], [sr + .18, 1], [sr + .95, 1], [sr + 1.2, 0]]), p: [.56 + .035 * Math.sin((u - sr) * 13), .74, .66], pitch: -1.3 }) } });
  R3.poseDog(DOG3, { t: t + 4, x: -.72, z: .3, yaw: .5, scale: .78, hop: hop(lt, [hb + .16, hb + .56], .36) * .4, eyes: 'open', eyeK: sm(lt, [[0, 1], [hb, 1], [hb + .15, 1.2], [hb + .9, .25]]), look: dart(lt, [[0, .3, .5], [hb - .2, .7, .9], [hb, .9, -.2]]), grin: sm(lt, [[hb, .3], [hb + .3, 1]]), mouthO: 0, tongue: lt > hb + .2 ? 1 : 0,
    headTilt: sm(lt, [[0, .14], [hb + .6, .14], [hb + 1, -.1]]), ear: [-.2, -.2], tail: t * (lt > hb ? 14 : 6), tailAmp: lt > hb ? .55 : .3 });
  R3.frame(ctx, null, camAt(lt, { pos: [.08, 1.2, 8.2], look: [.09, .63, 0] }, { pos: [.08, 1.16, 7.8], look: [.09, .63, 0] }, L.le + .8, 30), WARM);
  phone(ctx, inv(0, .45, lt), inv(wa - .05, wa + .3, lt), inv(mb - .05, mb + .3, lt), t);
  hand(ctx, 'עד הבית', 790, 430, inv(hb + .1, hb + .45, lt), { col: PAL.ember, size: 112, rot: -.06 });
  const ks = inv(sr - .1, sr + .3, lt); if (ks > 0) { hand(ctx, 'בכל השרון', 770, 560, ks, { col: PAL.forest, size: 92, rot: -.05 }); const dropY = kf(lt, [[sr - .2, -500], [sr + .1, 0, easeIn]]); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 985, 545 + dropY, .32, PAL.tang); ctx.restore(); }
} });

// 4 · THE TIP (product hero): long lens, slow orbit, the whole label sharp and clear of text. A level gauge beside the bag drops to "a week".
SHOT(4, { cues: L => [[L.find('שבוע') - .05, 'tick', .7], [L.find('שבוע') + .3, 'pop', .5], [L.find('מחליפים'), 'whoosh', .35], [L.find('בבהלה'), 'boing', .4]], draw(ctx, lt, t, L) {
  const mz = L.find('מזמינים'), sv = L.find('שבוע'), mc = L.find('מחליפים'), bh = L.find('בבהלה'), orbit = lerp(-.13, .15, easeIO(clamp(lt / (L.le + .6)))), RR = 11.2;
  const B = bagAt(-.27, 0, .1, 1.3, .02); R3.show(RUG, B, MT.g);
  MT.play('s4', 5.8, lt, { S: .82, seed: 6, path: [[0, 1.35, .38], [1.15, .66, .38]], cycle: .5, yaw: u => sm(u, [[0, -1.4], [.9, -1.25], [1.4, -.62]]), sit: u => sm(u, [[1.02, 0], [1.4, 1]]),
    head: u => [sm(u, [[0, .75], [sv - .28, .4], [sv - .05, -.5], [mc - .1, -.5], [mc + .15, .5]]), sm(u, [[0, 0], [sv - .2, 0], [sv, .12], [mc, .12], [mc + .2, -.04]]), sm(u, [[0, 0], [mc, 0], [mc + .35, .15], [bh, .15], [bh + .3, -.1]])],
    look: u => dart(u, [[0, 0, 0], [sv - .34, -.95, -.4], [mc - .16, .1, 0]]), lid: u => sm(u, [[0, 0], [bh, 0], [bh + .15, HAPPY.lid]]), lidLo: u => sm(u, [[bh, 0], [bh + .15, HAPPY.lo]]), brow: u => sm(u, [[0, .3], [mc, .3], [mc + .2, -.3], [bh, -.3], [bh + .2, .5]]), grin: u => sm(u, [[0, .5], [bh, .5], [bh + .2, 1.3]]), tailE: 1.1, tailC: .12, tailSway: .3, tailHz: 1.4,
    paw: { R: u => ({ k: sm(u, [[sv - .18, 0], [sv + .04, 1], [sv + .16, .8], [sv + .28, 1], [sv + .8, 1], [sv + 1.05, 0]]), p: [.14, .4, .36], pitch: -1.2 }) } });
  R3.frame(ctx, null, { pos: [.08 + Math.sin(orbit) * RR, 1.35, .1 + Math.cos(orbit) * RR], look: [.08, .47, .1], fov: 17 }, WARM);
  // the gauge
  const gk = easeOut(inv(mz - .1, mz + .3, lt)); if (gk > 0) { const [, y0] = R3.toScreen(-.55, .04, .2), [, y1] = R3.toScreen(-.55, 1.16, .2), x = 78, h = y0 - y1, lv = lerp(1, .2, sm(lt, [[mz + .1, 0], [sv + .1, 1]]));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = gk; rrect(ctx, x - 17, y1, 34, h, 17); fill(ctx, 'rgba(255,248,238,.92)'); ctx.save(); rrect(ctx, x - 11, y1 + 6, 22, h - 12, 11); ctx.clip(); ctx.fillStyle = lv > .3 ? PAL.leaf : PAL.tang; ctx.fillRect(x - 11, y0 - 6 - (h - 12) * lv, 22, h); ctx.restore(); ctx.restore(); }
  headline(ctx, 'נשאר שבוע? מזמינים', 380, inv(sv - .15, sv + .2, lt), { size: 96, col: PAL.forest });
} });

// 5 · THE STORE: crouch, stretch, arc, planted landing on the delivery box; he turns to us and waves. The bag stands clear beside him.
SHOT(5, { cues: L => [[L.find('קפצו') - .05, 'boing', .5], [L.find('לוויצמן'), 'pop', .5], [L.find('נתניה') - .25, 'whoosh', .5], [L.find('נתניה'), 'impact', .7], [L.find('מטטה') - .3, 'sparkle', .7]], draw(ctx, lt, t, L) {
  const vz = L.find('לוויצמן'), nt = L.find('נתניה'), am = L.find('מטטה') - .3, X = boxM(); X.position.set(.66, 0, 0); X.rotation.y = -.08;
  const B = bagAt(-.36, 0, .08, 1.12, .12); win(1.35, 1.08, .8); WIN.userData.draw(t * .4, .2); R3.show(WIN, RUG, B, X, MT.g, DOG3);
  MT.play('s5', 7, lt, { S: .86, seed: 9, x: 1.42, z: .1, jumps: [{ t: .36, d: .44, prep: .34, to: [.66, .02], y: .505, h: .34 }], yaw: u => sm(u, [[0, -1.5], [.85, -1.5], [1.35, -.1]]), sit: u => sm(u, [[.95, 0], [1.35, 1]]),
    head: u => [sm(u, [[0, 0], [.74, 0], [1.0, 1.1], [1.35, .05]]), sm(u, [[0, -.12], [.3, -.12], [.5, .1], [.8, .2], [1.1, 0]]), sm(u, [[vz, 0], [vz + .35, .13], [nt, .13], [nt + .4, -.1], [am, -.1], [am + .4, .08]])],
    look: u => dart(u, [[0, -.6, .7], [.4, -.3, -.8], [.72, .9, 0], [1.05, 0, 0]]), wide: u => sm(u, [[0, .6], [.8, .6], [1.1, .1]]), lid: u => sm(u, [[nt, 0], [nt + .16, HAPPY.lid], [nt + .8, HAPPY.lid], [nt + .95, 0]]), lidLo: u => sm(u, [[nt, 0], [nt + .16, 1], [nt + .8, 1], [nt + .95, .1]]), brow: .4, grin: u => sm(u, [[0, .3], [1, .3], [1.3, 1.1]]),
    tailE: 1.15, tailC: .11, tailSway: .35, paw: { R: u => ({ k: sm(u, [[vz + .05, 0], [vz + .3, 1], [nt + .75, 1], [nt + 1.0, 0], [am, 0], [am + .22, 1]]), p: [.29 + .04 * Math.sin(u * 12), 1.22, .3], pitch: -1.3 }) } });
  R3.poseDog(DOG3, { t: t + 3, x: -.96, z: .1, yaw: .42, scale: .78, hop: hop(lt, [nt + .05], .4) * .3, eyes: 'open', eyeK: sm(lt, [[0, 1], [nt + .3, 1], [nt + .6, .25]]), look: dart(lt, [[0, .9, .2], [.55, .7, .9], [1.4, .1, 0]]), grin: .9, mouthO: 0, tongue: .9, headTilt: Math.sin(t * 1.3) * .06, ear: [-.15, -.15], tail: t * 12, tailAmp: .5 });
  R3.frame(ctx, null, camAt(lt, { pos: [.05, 1.25, 8.5], look: [.04, .7, 0] }, { pos: [.05, 1.22, 7.9], look: [.04, .7, 0] }, L.le + 1, 30), WARM);
  const kl = pop(lt, am, .45); if (kl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 380); ctx.scale(kl, kl); text(ctx, 'אקונה מטטה', 0, 0, 120, { fill: PAL.forest }); ctx.restore(); }
  const ka = easeOut(inv(vz - .1, vz + .3, lt)); if (ka > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ka; text(ctx, 'ויצמן 24, נתניה', 500, 505, 66, { font: FONT.body, fill: PAL.ink }); ctx.restore(); }
  const dropY = kf(lt, [[nt - .3, -700], [nt, 0, easeIn]]); if (lt > nt - .3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); mapPin(ctx, 815, 525 + dropY, .5, PAL.tang); ctx.restore(); }
} });

END({ bridge: 'שלחו למי שסוחב שקים', lines: ['משלוחים מנתניה לכל השרון', 'מזון וציוד לכלבים וחתולים'] });

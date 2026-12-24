// Animation lab, 24.12.2026: the new Matata rig. walk / heavy push / jump / acting close-up. Not for publishing.
SERIES({ badge: 'מעבדת אנימציה', look: 'editorial' }); MEDIA({ bag: 'media/bag.jpg' });
const MAT = MO.makeMatata(), WIN = R3.makeWindow(); let BG_; const bag = () => BG_ || (BG_ = R3.makeBag(IMG.bag, { crop: [.262, .075, .632, .93], bg: '#F4F1EC', side: '#E6DFD6' }));
const LOOK = { bg: '#DDBB90', floor: '#EDC6C2', key: 1.05, hemi: .3, rim: 1.5, noTone: true }, io = MO.io, k2 = (t, K) => kf(t, K, io);
const cam = (lt, d, a, b, fov) => ({ pos: MO.mixP(a.p, b.p, io(lt / d)), look: MO.mixP(a.l, b.l, io(lt / d)), fov });

// 0 · WALK: enters, slows, stops, looks at us
const dist = t => { const v = 1.0, T0 = 1.55, dc = .7; return t < T0 ? v * t : t < T0 + dc ? v * T0 + v * (t - T0) - v * (t - T0) ** 2 / (2 * dc) : v * T0 + v * dc / 2; };
SHOT(0, { captions: false, draw(ctx, lt, t) {
  R3.show(MAT, WIN); WIN.position.set(1.1, 2.1, -3.7); WIN.userData.draw(t);
  const d = dist(lt) + .35, w = MO.walk(d), go = k2(lt, [[1.6, 1], [2.2, 0]]), turn = MO.spring(q => q > 1.95 ? 1 : 0, lt, { f: 2.2, z: .6, r: -.5 });
  MO.pose(MAT, { t, x: -1.95 + d, z: .2, yaw: Math.PI / 2 - .35, scale: 1.05, ...w, arch: .015 + .01 * w.sway * go,
    headOff: [0, .29 + MO.walk(d - .05).bob * 1.4, .2], headRot: [.06 * go, -1.0 * turn, .1 * turn + .03 * w.sway * go], look: MO.dart(lt, [[0, [.2, 0]], [1.85, [-.7, .1]], [2.25, [0, 0]]]),
    lid: MO.blinks(lt, [.7, 1.95]) , grin: .4 + .5 * turn, ear: [.05 * w.sway, .05 * w.sway], cloth: .12 * MO.spring(q => MO.walk(dist(q) + .35).bob * 40, lt, { f: 3, z: .3 }),
    tail: MO.tailDrag(lt, q => [1.0, .5 * Math.sin(q * 4.2)]) });
  R3.frame(ctx, null, cam(lt, 2.8, { p: [-.75, 1.05, 7.4], l: [-.7, .8, 0] }, { p: [.45, 1.0, 6.2], l: [.4, .74, 0] }, 28), LOOK);
} });

// 1 · PUSH: two heaves move it a little, one fails, the last gets it going. effort big, effect small = heavy
const HV = [[.35, .1], [1.25, .1], [2.15, .02], [2.85, .3]];
const bagX = t => HV.reduce((s, [a, d]) => s + d * io((t - a - .22) / .42), 0);
const eff = t => HV.reduce((m, [a]) => Math.max(m, io((t - a) / .24) * (1 - io((t - a - .62) / .25))), 0), wind = t => HV.reduce((m, [a]) => Math.max(m, io((t - a + .22) / .18) * (1 - io((t - a) / .16))), 0);
SHOT(1, { captions: false, draw(ctx, lt, t) {
  const B = bag(); R3.show(MAT, B, WIN); WIN.position.set(-.8, 2.2, -3.7); WIN.userData.draw(t);
  const bx = .5 + bagX(lt), e = eff(lt), w = wind(lt), E = MO.spring(eff, lt, { f: 3.2, z: .5 }), lean = MO.spring(q => (bagX(q + .06) - bagX(q)) * 1.3 + eff(q) * .04, lt, { f: 2.6, z: .28 });
  B.scale.set(1.45, 1.45 * (1 + lean * .1), 1.45); B.rotation.set(0, -.42, -lean, 'ZYX'); B.position.set(bx, Math.abs(Math.sin(lean)) * .4 * .5, 0);
  const rx = -.62, S = 1.05, L = x => (x - rx) / S, tr = Math.sin(lt * 62) * .004 * e, face = bx - .45;
  const hind = (x0, seq) => MO.steps(lt, [x0[0], 0, x0[1]], seq);
  const FR = hind([.12, -.36], [[1.0, [.12, 0, -.26]], [2.62, [.12, 0, -.22], .2], [3.3, [.12, 0, .0], .22]]), FLh = hind([-.12, -.2], [[.95 + .85, [-.12, 0, -.08]], [3.08, [-.12, 0, .1], .22]]);
  const hx = L(face) - .62 + .06 * E - .07 * w, slip = lt > 2.35 && lt < 2.6 ? Math.sin((lt - 2.35) / .25 * Math.PI) * .05 : 0; FLh[2] -= slip;
  MO.pose(MAT, { t, x: rx, z: .1, yaw: Math.PI / 2 - .12, scale: S, hip: [0, .33 - .05 * E - .03 * w, hx], chest: [0, .47 - .03 * E + tr, hx + .33 + .03 * E], arch: .02 + .05 * w - .03 * E, sq: w,
    feet: { RL: FLh, RR: FR, FL: Object.assign([-.1, .47 + tr, L(face) - .03], { rx: -1.35 }), FR: Object.assign([.1, .52 + tr, L(face) - .03], { rx: -1.35 }) },
    headOff: [0, .23 - .05 * E, .1 + .02 * E - .03 * w], headRot: [.24 * E - .1 * w, -.75 + .3 * E, .1 * E + tr * 4], headSq: .035 * E, puff: w,
    lid: [.15 + .75 * E, .1 + .62 * E].map(v => Math.max(v, MO.blinks(lt, [1.12, 2.7]))), lidTilt: .3 * E, look: MO.dart(lt, [[0, [.4, 0]], [2.42, [-.5, .2]], [2.8, [.4, 0]]]), mouthO: Math.max(0, .5 * w), earBack: .7 * E, cloth: -.3 * E,
    tail: MO.tailDrag(lt, q => [.35 + .5 * eff(q), .5 * Math.sin(q * 5)], { curl: .7 }) });
  R3.frame(ctx, null, cam(lt, 3.9, { p: [-.2, 1.05, 7.3], l: [0, .74, 0] }, { p: [.05, 1.0, 6.7], l: [.12, .74, 0] }, 28), LOOK);
} });

// 2 · JUMP: butt wiggle, crouch, launch chest first, hind legs trail, front paws land first, the bag gives, settle into a sit
const TO = 1.05, AIR = .5, TOP = 1.05, X0 = -.72, X1 = .42;
const arc = t => { const u = clamp((t - TO) / AIR); return [lerp(X0, X1, u), lerp(0, TOP, u) + 4 * .42 * u * (1 - u)]; };
SHOT(2, { captions: false, mb: lt => lt > TO - .05 && lt < TO + AIR + .1 ? 5 : 1, draw(ctx, lt, t) {
  const B = bag(); R3.show(MAT, B); const land = TO + AIR, give = MO.spring(q => q > land && q < land + .1 ? 1 : 0, lt, { f: 3, z: .22 });
  B.rotation.set(0, -.3, 0, 'XYZ'); B.position.set(X1, 0, 0); B.scale.set(1.45 * (1 + .09 * give), 1.38 * (1 - .13 * give), 1.45 * (1 + .09 * give)); const drop = -.14 * give;
  const cr = k2(lt, [[.15, 0], [.45, 1], [TO - .1, 1], [TO, 0]]), wig = Math.sin(lt * 24) * .045 * k2(lt, [[.4, 0], [.5, 1], [TO - .22, 1], [TO - .12, 0]]), sit = MO.spring(q => q > land + .22 ? 1 : 0, lt, { f: 2.3, z: .5 }), sqz = MO.spring(q => q > land + .02 && q < land + .12 ? 1 : 0, lt, { f: 3.2, z: .35 });
  const [cx, cy] = arc(lt + .05), [hx, hy] = arc(lt - .05), S = .92, hz = (hx - X0) / S, cz = (cx - X0) / S, up = clamp((lt - TO) / AIR), ln = lt > TO ? Math.sin(Math.PI * Math.min(1, up * 1.6)) * (up < .62 ? 1 : 0) : 0;
  let hip = [wig, .43 - .15 * cr + hy / S - .1 * sqz, -.2 - .05 * cr + hz], chest = [0, .44 - .2 * cr + cy / S + .1 * ln - .08 * sqz, .2 + cz];
  const at = (X1 - X0) / S; hip = MO.mixP(hip, [0, .2 + TOP / S, -.1 + at], sit); chest = MO.mixP(chest, [0, .47 + TOP / S, .12 + at], sit); const dY = drop / S * (lt > land - .05 ? 1 : 0); hip[1] += dY; chest[1] += dY;
  const foot = (k, lv, ld, tuck) => { const h = MO.HOME[k], s = MO.SIT.feet[k], a = [h[0], 0, h[1]], b = MO.mixP([h[0] * .8, TOP / S, h[1] * .55 + at], [s[0] * .8, TOP / S, s[2] * .8 + at], k2(lt, [[land + .25, 0], [land + .5, 1]])), u = clamp((lt - lv) / (ld - lv)); b[1] += dY; if (u <= 0) return a; const an = k[0] === 'F' ? chest : hip, m = MO.mixP(a, b, io(u)), g = [h[0] * .8, an[1] + tuck[0], an[2] + lerp(tuck[1], tuck[2], u)], r = u >= 1 ? b : MO.mixP(m, g, Math.pow(Math.sin(Math.PI * u), .7)); r.pitch = u < 1 ? Math.sin(Math.PI * u) * 1.1 : 0; return r; };
  const la = MO.spring(q => q > TO && q < land ? -1 : q >= land && q < land + .15 ? .8 : 0, lt, { f: 3, z: .35 });
  MO.pose(MAT, { t, x: X0, z: .1, yaw: Math.PI / 2 - .3, scale: S, hip, chest, arch: .03 * cr - .04 * ln + .035 * sit + .05 * sqz, sq: cr * .6 + sqz,
    feet: { FL: foot('FL', TO - .06, land - .04, [-.24, .1, .2]), FR: foot('FR', TO - .03, land, [-.26, .1, .17]), RL: foot('RL', TO + .07, land + .12, [-.28, -.24, .06]), RR: foot('RR', TO + .09, land + .15, [-.3, -.2, .04]) },
    headOff: [0, .29 - .07 * cr - .06 * sqz, .19 + .03 * cr], headRot: [.18 * cr - .3 * ln + .25 * sqz, -.9 * k2(lt, [[land + .45, 0], [land + .7, 1]]), .1 * sit], headSq: .06 * sqz, earBack: Math.max(0, -la * .5), ear: [la * .2, la * .2],
    dil: 1 + .35 * cr, look: MO.dart(lt, [[0, [0, 0]], [.2, [.2, .9]], [land + .4, [0, 0]]]), lid: Math.max(MO.blinks(lt, [land, land + .62]), 0), grin: sit, mouthO: .5 * ln, cloth: .5 * la,
    tail: MO.tailDrag(lt, q => [q > TO && q < land + .05 ? -.5 : .6, .5 * Math.sin(q * 5)], { curl: .8, lag: .2 }) });
  R3.frame(ctx, null, cam(lt, 3.1, { p: [-.3, 1.2, 8.2], l: [-.15, 1.0, 0] }, { p: [.15, 1.45, 6.8], l: [.3, 1.2, 0] }, 28), LOOK);
} });

// 3 · ACTING: thought before action. eyes dart first, then the head, then ears. suspicion -> idea -> smile
SHOT(3, { captions: false, draw(ctx, lt, t) {
  R3.show(MAT, WIN); WIN.position.set(1.0, 2.0, -3.7); WIN.userData.draw(t); const s = MO.spring, hy = s(q => q < .55 ? 0 : q < 1.35 ? .55 : 0, lt, { f: 2, z: .55, r: -.6 }), idea = s(q => q > 1.6 ? 1 : 0, lt, { f: 2.8, z: .4, r: -.8 }), sm = k2(lt, [[1.85, 0], [2.15, 1]]);
  const P = MO.SIT; MO.pose(MAT, { t, x: 0, z: .4, yaw: 0, scale: 1.1, ...P, chest: [0, .47 + .025 * idea, .12],
    headOff: [.03 * hy, .3 + .03 * idea, .17], headRot: [.05 - .08 * idea, hy, .16 * s(q => q > .7 && q < 1.5 ? 1 : 0, lt, { f: 2, z: .5 }) - .1 * sm], headSq: -.03 * idea * (1 - sm),
    look: MO.dart(lt, [[0, [0, 0]], [.4, [.9, 0]], [.95, [.6, .1]], [1.12, [.9, -.1]], [1.3, [0, .1]], [1.55, [.1, .8]], [1.8, [0, 0]]]),
    lid: [k2(lt, [[.45, 0], [.6, .45], [1.45, .45], [1.6, 0], [1.95, 0], [2.15, .25]]), k2(lt, [[.45, 0], [.6, .2], [1.45, .2], [1.6, 0], [1.95, 0], [2.15, .25]])].map(v => Math.max(v, MO.blinks(lt, [.38, 1.28, 2.5]))), smileEye: sm, lidTilt: -.1 * sm,
    dil: 1 + .25 * idea, grin: sm, mouthO: .35 * idea * (1 - sm), ear: [s(q => q > .62 && q < 1.3 ? .35 : 0, lt, { f: 4, z: .35 }), s(q => q > .7 && q < .85 ? .4 : 0, lt, { f: 5, z: .3 })], tail: MO.tailDrag(lt, q => [.5, .9 * Math.sin(q * 3)]) });
  R3.frame(ctx, null, cam(lt, 3, { p: [.4, 1.0, 4.5], l: [0, .84, .4] }, { p: [.25, 1.0, 4.0], l: [0, .86, .4] }, 28), LOOK);
} });
END({ lines: ['', ''] });

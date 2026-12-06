// ============================================================
//  Characters. The series host is MATATA, the store's orange cat
//  with a green bandana that carries the logo heart.
//  drawCat(ctx, o) / drawDog(ctx, o): o.x,o.y = ground point, o.s = sitting height in px.
// ============================================================
const CAT = { fur: '#E8641E', dark: '#C9520F', stripe: '#B84A10', cream: '#FFF4EA', eye: '#FFC83D', nose: '#E77F86', inner: '#F4A9A0' };
const DOG = { fur: '#D9A066', dark: '#B67B45', ear: '#8A5A33', cream: '#FFF4EA', eye: '#16261C', nose: '#16261C', tongue: '#E77F86' };

// shared face: eyes, brows, muzzle, mouth.  f = {eyes, look:[x,y], blink, mouth, brow, blush}
function drawEyes(ctx, f, sp, ey, R, kind) {
  const look = f.look || [0, 0];
  for (const side of [-1, 1]) {
    const x = side * sp, y = ey;
    ctx.save();
    const mode = f.blink >= 1 ? 'closed' : (f.eyes || 'open');
    if (mode === 'closed' || mode === 'happy') {
      ctx.beginPath(); const up = mode === 'happy' ? -1 : 1;
      ctx.moveTo(x - R * .9, y); ctx.quadraticCurveTo(x, y + up * -R * .9 * -1, x + R * .9, y);
      stroke(ctx, PAL.ink, R * .32); ctx.restore(); continue;
    }
    const wide = mode === 'wide' ? 1.22 : 1, rx = R * .88 * wide, ry = R * wide;
    ellipse(ctx, x, y, rx, ry); fill(ctx, kind === 'cat' ? CAT.eye : '#fff');
    ctx.save(); ellipse(ctx, x, y, rx, ry); ctx.clip();
    const px = x + look[0] * rx * .45, py = y + look[1] * ry * .4;
    if (kind === 'cat') { ellipse(ctx, px, py, mode === 'wide' ? R * .55 : R * .3, R * .78); fill(ctx, PAL.ink); }
    else { circle(ctx, px, py, R * .62); fill(ctx, PAL.ink); }
    circle(ctx, px - R * .22, py - R * .35, R * .2); fill(ctx, '#fff');
    // eyelid: half-closed (smug / sleepy) or blink in progress
    const lid = mode === 'half' ? .5 : (f.blink || 0);
    if (lid > 0) { ctx.fillStyle = kind === 'cat' ? CAT.fur : DOG.fur; ctx.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); line(ctx, x - rx, y - ry + ry * 2 * lid, x + rx, y - ry + ry * 2 * lid, R * .16, PAL.ink); }
    ctx.restore(); ctx.restore();
    if (f.brow) { ctx.save(); ctx.translate(x, y - ry - R * .45); ctx.rotate(side * f.brow * .35); line(ctx, -R * .55, 0, R * .55, 0, R * .26, kind === 'cat' ? CAT.stripe : DOG.ear); ctx.restore(); }
  }
}
function drawMouth(ctx, kind, m, x, y, R) {
  const ink = PAL.ink;
  if (m === 'o') { ellipse(ctx, x, y + R * .5, R * .32, R * .42); fill(ctx, ink); return; }
  if (m === 'grin' || m === 'open') {
    ctx.beginPath(); ctx.moveTo(x - R * .75, y + R * .1); ctx.quadraticCurveTo(x, y + R * (m === 'open' ? 1.5 : 1.15), x + R * .75, y + R * .1); ctx.closePath(); fill(ctx, '#7A2E2E');
    ctx.save(); ctx.clip(); ellipse(ctx, x, y + R * 1.05, R * .45, R * .35); fill(ctx, CAT.nose); ctx.restore(); return;
  }
  if (m === 'flat') { line(ctx, x - R * .4, y + R * .35, x + R * .4, y + R * .35, R * .16, ink); return; }
  if (m === 'frown') { ctx.beginPath(); ctx.moveTo(x - R * .45, y + R * .5); ctx.quadraticCurveTo(x, y + R * .1, x + R * .45, y + R * .5); stroke(ctx, ink, R * .16); return; }
  if (m === 'smug') { ctx.beginPath(); ctx.moveTo(x - R * .1, y + R * .1); ctx.quadraticCurveTo(x + R * .3, y + R * .45, x + R * .6, y + R * .1); stroke(ctx, ink, R * .16); return; }
  // default: cat "w" smile
  ctx.beginPath(); ctx.moveTo(x - R * .55, y + R * .15); ctx.quadraticCurveTo(x - R * .28, y + R * .55, x, y + R * .12);
  ctx.quadraticCurveTo(x + R * .28, y + R * .55, x + R * .55, y + R * .15); stroke(ctx, ink, R * .15);
}

// ---------- the host cat, sitting, facing camera ----------
// o: {x,y,s, face:{eyes,look,blink,mouth,brow,blush}, tail(phase), tailAmp, headTilt, bob, squash, pawUp(0..1), pawPoint(-1..1),
//     earL, earR (rotation), bandana:true, flip:false, shadow:true}
function drawCat(ctx, o) {
  const u = (o.s || 600) / 100, f = Object.assign({ eyes: 'open', mouth: 'smile', look: [0, 0] }, o.face || {});
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.shadow !== false) shadow(ctx, 0, 0, 44 * u);
  if (o.flip) ctx.scale(-1, 1);
  const sq = o.squash || 0; ctx.scale(1 + sq * .12, 1 - sq * .15); ctx.translate(0, -(o.bob || 0) * u);
  ctx.scale(u, u);
  // tail
  const sway = Math.sin(o.tail || 0) * (o.tailAmp ?? .35);
  ctx.save(); ctx.translate(26, -10); ctx.rotate(sway);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(34, 4, 46, -30, 34, -62); stroke(ctx, CAT.fur, 13);
  ctx.beginPath(); ctx.moveTo(38, -50); ctx.quadraticCurveTo(40, -58, 34, -64); stroke(ctx, CAT.stripe, 13);
  ctx.restore();
  // body
  const body = () => { ctx.beginPath(); ctx.moveTo(-30, -2); ctx.bezierCurveTo(-38, -40, -22, -62, 0, -62); ctx.bezierCurveTo(22, -62, 38, -40, 30, -2); ctx.closePath(); };
  body(); fill(ctx, CAT.fur); shade(ctx, body, [-38, -62, 76, 62], 1, .12);
  ellipse(ctx, 0, -34, 15, 22); fill(ctx, CAT.cream);                       // chest
  [[-22, -30], [22, -30]].forEach(([x, y]) => { line(ctx, x - 4, y, x + 4, y - 3, 3.5, CAT.stripe); });
  // front legs (+ optional raised paw)
  const legs = (side, up) => {
    ctx.save(); ctx.translate(side * 11, -26);
    if (up > 0) ctx.rotate(side * -up * 2.2 + (o.pawPoint || 0) * .4 * up);
    rrect(ctx, -6.5, 0, 13, 26, 6.5); fill(ctx, CAT.fur);
    ellipse(ctx, 0, 25, 8.5, 5.5); fill(ctx, CAT.cream);
    line(ctx, -2.6, 23, -2.6, 28, 1.4, CAT.dark); line(ctx, 2.6, 23, 2.6, 28, 1.4, CAT.dark);
    ctx.restore();
  };
  legs(-1, 0); legs(1, o.pawUp || 0);
  // bandana (store green, logo heart)
  if (o.bandana !== false) {
    poly(ctx, [[-20, -58], [20, -58], [0, -38]]); fill(ctx, PAL.leaf);
    ctx.beginPath(); ctx.moveTo(-21, -60); ctx.quadraticCurveTo(0, -52, 21, -60); stroke(ctx, '#066A35', 5);
    heart(ctx, 0, -48, 7, PAL.paper);
  }
  // head
  ctx.save(); ctx.translate(0, -76); ctx.rotate(o.headTilt || 0);
  const ear = (side, rot) => {
    ctx.save(); ctx.translate(side * 20, -16); ctx.rotate(side * .12 + (rot || 0));
    poly(ctx, [[-11, 4], [side * 4, -26], [11, 2]]); ctx.lineJoin = 'round'; fill(ctx, CAT.fur); stroke(ctx, CAT.fur, 5);
    poly(ctx, [[-6, 1], [side * 3, -17], [6, 0]]); fill(ctx, CAT.inner);
    ctx.restore();
  };
  ear(-1, o.earL); ear(1, o.earR);
  const head = () => { ellipse(ctx, 0, 0, 33, 28); };
  head(); fill(ctx, CAT.fur); shade(ctx, head, [-33, -28, 66, 56], 1, .1);
  // cheek fluff
  poly(ctx, [[-33, 4], [-40, 10], [-31, 12], [-37, 18], [-26, 17]]); fill(ctx, CAT.fur);
  poly(ctx, [[33, 4], [40, 10], [31, 12], [37, 18], [26, 17]]); fill(ctx, CAT.fur);
  // forehead stripes
  line(ctx, 0, -27, 0, -17, 3.6, CAT.stripe); line(ctx, -7, -25, -5, -17, 3.2, CAT.stripe); line(ctx, 7, -25, 5, -17, 3.2, CAT.stripe);
  ellipse(ctx, 0, 11, 14, 10); fill(ctx, CAT.cream);                        // muzzle
  if (f.blush) { ellipse(ctx, -19, 9, 6, 3.5); fill(ctx, 'rgba(231,127,134,.55)'); ellipse(ctx, 19, 9, 6, 3.5); fill(ctx, 'rgba(231,127,134,.55)'); }
  drawEyes(ctx, f, 12.5, -3, 7.6, 'cat');
  poly(ctx, [[-4, 5], [4, 5], [0, 9.5]]); fill(ctx, CAT.nose);
  drawMouth(ctx, 'cat', f.mouth, 0, 9, 7);
  ctx.globalAlpha = .9;
  for (const s of [-1, 1]) { line(ctx, s * 12, 12, s * 36, 8, 1.3, '#fff'); line(ctx, s * 12, 15, s * 35, 17, 1.3, '#fff'); }
  ctx.restore();
  ctx.restore();
}

// ---------- the host cat, side view, walking or standing ----------
// o: {x,y,s, walk(phase), speed, face, flip}
function drawCatSide(ctx, o) {
  const u = (o.s || 600) / 100, f = Object.assign({ eyes: 'open', mouth: 'smile', look: [.6, 0] }, o.face || {});
  const ph = o.walk || 0, mv = o.walking ? 1 : 0;
  ctx.save(); ctx.translate(o.x, o.y); if (o.shadow !== false) shadow(ctx, 0, 0, 52 * u);
  if (o.flip) ctx.scale(-1, 1); ctx.scale(u, u); ctx.translate(0, -Math.abs(Math.sin(ph)) * 2 * mv);
  const leg = (x, p, back) => { ctx.save(); ctx.translate(x, -30); ctx.rotate(Math.sin(p) * .45 * mv); rrect(ctx, -5.5, 0, 11, 31, 5.5); fill(ctx, back ? CAT.dark : CAT.fur); ellipse(ctx, 1.5, 30, 7, 4.5); fill(ctx, back ? '#E9D9C8' : CAT.cream); ctx.restore(); };
  leg(-24, ph + Math.PI, true); leg(22, ph, true);
  // tail up, curling
  ctx.save(); ctx.translate(-36, -46); ctx.rotate(Math.sin(ph * .5) * .15 - .2);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-22, -8, -26, -40, -12, -54); stroke(ctx, CAT.fur, 11); ctx.restore();
  const body = () => { ellipse(ctx, -2, -44, 42, 21); };
  body(); fill(ctx, CAT.fur); shade(ctx, body, [-44, -65, 84, 42], -1, .1);
  [-20, -8, 4].forEach(x => line(ctx, x, -63, x + 3, -55, 3.4, CAT.stripe));
  leg(-30, ph, false); leg(28, ph + Math.PI, false);
  // bandana at the neck
  poly(ctx, [[26, -58], [40, -36], [22, -40]]); fill(ctx, PAL.leaf);
  // head
  const hd = o.headDrop || 0; if (hd) { ctx.beginPath(); ctx.moveTo(22, -60); ctx.quadraticCurveTo(44, -60, 40 + hd * .35, -66 + hd); ctx.lineTo(30 + hd * .2, -56 + hd * .9); ctx.lineTo(18, -40); ctx.closePath(); fill(ctx, CAT.fur); }   // neck when the head goes down (drinking)
  ctx.save(); ctx.translate(40 + hd * .35, -66 + hd); ctx.rotate(o.headTilt || 0);
  poly(ctx, [[-14, -14], [-10, -38], [2, -20]]); fill(ctx, CAT.fur); poly(ctx, [[-10, -17], [-8, -31], [-1, -20]]); fill(ctx, CAT.inner);
  poly(ctx, [[4, -18], [16, -36], [18, -12]]); fill(ctx, CAT.fur);
  ellipse(ctx, 2, -2, 25, 22); fill(ctx, CAT.fur);
  ellipse(ctx, 18, 6, 11, 8); fill(ctx, CAT.cream);
  poly(ctx, [[24, 0], [29, 0], [27, 4]]); fill(ctx, CAT.nose);
  drawEyes(ctx, f, 0, -4, 6.6, 'cat'); // single visible eye pair collapses to one at x=0
  if (o.tongue > 0) { ellipse(ctx, 25, 13 + 4 * o.tongue, 4.5, 3 + 4 * o.tongue); fill(ctx, PAL.pink); }   // lapping tongue, 0..1
  for (const k of [0, 1]) line(ctx, 18, 7 + k * 3, 40, 4 + k * 7, 1.2, '#fff');
  ctx.restore();
  ctx.restore();
}

// ---------- a dog (guest character), sitting, facing camera ----------
function drawDog(ctx, o) {
  const u = (o.s || 600) / 100, f = Object.assign({ eyes: 'open', mouth: 'open', look: [0, 0] }, o.face || {});
  const C = Object.assign({}, DOG, o.colors || {});
  ctx.save(); ctx.translate(o.x, o.y); if (o.shadow !== false) shadow(ctx, 0, 0, 48 * u);
  if (o.flip) ctx.scale(-1, 1); const sq = o.squash || 0; ctx.scale(1 + sq * .12, 1 - sq * .15); ctx.translate(0, -(o.bob || 0) * u); ctx.scale(u, u);
  ctx.save(); ctx.translate(28, -14); ctx.rotate(Math.sin(o.tail || 0) * .5 - .4); rrect(ctx, -5, -34, 10, 36, 5); fill(ctx, C.fur); ctx.restore();
  const body = () => { ctx.beginPath(); ctx.moveTo(-32, -2); ctx.bezierCurveTo(-40, -44, -24, -66, 0, -66); ctx.bezierCurveTo(24, -66, 40, -44, 32, -2); ctx.closePath(); };
  body(); fill(ctx, C.fur); shade(ctx, body, [-40, -66, 80, 66], 1, .12);
  ellipse(ctx, 0, -36, 16, 24); fill(ctx, C.cream);
  for (const side of [-1, 1]) { ctx.save(); ctx.translate(side * 12, -28); if (side > 0 && o.pawUp) ctx.rotate(-o.pawUp * 2.1); rrect(ctx, -7, 0, 14, 28, 7); fill(ctx, C.fur); ellipse(ctx, 0, 27, 9, 6); fill(ctx, C.cream); ctx.restore(); }
  if (o.collar !== false) { rrect(ctx, -20, -64, 40, 8, 4); fill(ctx, o.collarCol || PAL.sky); circle(ctx, 0, -54, 5); fill(ctx, PAL.sun); }
  ctx.save(); ctx.translate(0, -82); ctx.rotate(o.headTilt || 0);
  const ear = side => { ctx.save(); ctx.translate(side * 27, -14); ctx.rotate(side * (.25 + Math.sin(o.ear || 0) * .12)); ellipse(ctx, side * 4, 18, 11, 24); fill(ctx, C.ear); ctx.restore(); };
  ellipse(ctx, 0, 0, 31, 29); fill(ctx, C.fur);
  ear(-1); ear(1);
  ellipse(ctx, 0, 14, 17, 13); fill(ctx, C.cream);
  drawEyes(ctx, f, 12, -4, 6.4, 'dog');
  ellipse(ctx, 0, 7, 6.5, 4.8); fill(ctx, C.nose);
  drawMouth(ctx, 'dog', f.mouth, 0, 12, 7);
  if (f.mouth === 'open') { rrect(ctx, -4.5, 18, 9, 12, 4.5); fill(ctx, C.tongue); }
  ctx.restore(); ctx.restore();
}

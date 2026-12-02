// ============================================================
//  Akuna Matata story engine: core helpers (canvas, 1080x1920)
//  Camera, easing and shot ideas adapted from claude-animation-skills (MIT, see ../LICENSE-...)
//  Look: the store's flat print style. No ink outlines, soft contact shadows, brand palette only.
// ============================================================
const W = 1080, H = 1920, FPS = 30;
const PAL = {
  leaf: '#078B45', forest: '#0A4D2C', tang: '#E8641E', ember: '#C94D0C', sky: '#1A9FD9', sun: '#FFC83D',
  paper: '#FFF4EA', kraft: '#E9D2AE', ink: '#16261C', cream: '#FFF6E9', pink: '#E77F86', rose: '#F4A9A0',
  mint: '#BFE6CF', skyLite: '#BEE6F7', sand: '#F3DDB8', wall: '#FBE7D3', grey: '#8A9A90',
};
const FONT = { display: '"Fredoka","Rubik",sans-serif', poster: '"Karantina","Fredoka",sans-serif', body: '"Rubik",sans-serif', hand: '"Amatic","Rubik",sans-serif' };
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIn = t => t * t * t;
const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const elastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1;
const linear = t => t;
// spring-in 0..1 starting at time a (seconds), duration d
const pop = (t, a, d = .45) => backOut(inv(a, a + d, t));
const fadeIn = (t, a, d = .3) => easeOut(inv(a, a + d, t));
const fadeOut = (t, a, d = .3) => 1 - easeIn(inv(a, a + d, t));

// keyframes: [[t, v, easeFn?], ...] (v number or array)
function kf(t, keys, fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = (keys[i + 1][2] || fn)(inv(t0, t1, t));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], e)) : lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
// smooth noise-ish shake, amplitude in px
function shake(t, amp, freq = 1, seed = 0) {
  return [amp * (Math.sin(t * 13.1 * freq + seed) * .6 + Math.sin(t * 7.3 * freq + 1.3 + seed) * .4),
          amp * (Math.sin(t * 11.7 * freq + 2.1 + seed) * .6 + Math.sin(t * 5.9 * freq + .4 + seed) * .4)];
}
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
// impact shake that decays after time a
const hit = (t, a, amp = 22, d = .35) => { if (t < a || t > a + d) return [0, 0]; const k = 1 - (t - a) / d; return shake(t * 4, amp * k * k, 2.3, a); };

// ---------- camera ----------
// cam = {x, y, z, r}: the world point at screen centre, zoom, roll. par = parallax depth (0 far .. 1 subject)
function applyCam(ctx, cam, par = 1) {
  const cx = lerp(540, cam.x, par), cy = lerp(960, cam.y, par), z = lerp(1, cam.z, par);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(540, 960); ctx.rotate((cam.r || 0) * par); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
// a slow push-in with handheld drift, the default for every shot
function pushCam(t, lt, o = {}) {
  const hh = handheld(t, o.shake ?? 4);
  return { x: (o.x ?? 540) + hh[0] + (o.vx || 0) * lt, y: (o.y ?? 960) + hh[1] + (o.vy || 0) * lt, z: (o.z ?? 1) + (o.push ?? .03) * lt, r: (o.r || 0) + Math.sin(t * .5) * .004 };
}

// ---------- primitives ----------
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(.01, r), 0, TAU); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); }
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function poly(ctx, pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fill(); }
function stroke(ctx, c, lw) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function line(ctx, x1, y1, x2, y2, lw, c = PAL.ink) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); stroke(ctx, c, lw); }
function shadow(ctx, x, y, rx, a = .22) { ellipse(ctx, x, y, rx, rx * .16); fill(ctx, `rgba(22,38,28,${a})`); }
// cel shade one side of a path (flat print look)
function shade(ctx, pathFn, bbox, side = 1, amt = .14, w = .42, col = '22,38,28') {
  ctx.save(); pathFn(); ctx.clip(); const [x, y, bw, bh] = bbox; ctx.fillStyle = `rgba(${col},${amt})`;
  if (side > 0) ctx.fillRect(x + bw * (1 - w), y, bw * w + 2, bh); else ctx.fillRect(x - 2, y, bw * w, bh); ctx.restore();
}

// ---------- text (Hebrew, RTL) ----------
function text(ctx, str, x, y, size, o = {}) {
  ctx.save();
  ctx.direction = o.dir || 'rtl';
  ctx.font = `${o.weight || 700} ${size}px ${o.font || FONT.display}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.blur ?? 18; ctx.shadowOffsetY = o.sy ?? 6; }
  if (o.sw) { ctx.lineWidth = o.sw; ctx.strokeStyle = o.stroke || PAL.ink; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = o.fill || PAL.ink; ctx.fillText(str, x, y);
  ctx.restore();
}
function textW(ctx, str, size, o = {}) { ctx.save(); ctx.font = `${o.weight || 700} ${size}px ${o.font || FONT.display}`; const w = ctx.measureText(str).width; ctx.restore(); return w; }

// ---------- effects & props shared by every story ----------
function burst(ctx, x, y, r, n = 11, col = PAL.sun, seed = 5, inner = .58) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU; const rr = i % 2 ? r * inner * (.85 + R() * .3) : r * (.82 + R() * .36); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  poly(ctx, pts); fill(ctx, col);
}
function sparkle(ctx, x, y, r, a = 1, col = '#fff') {
  if (r <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * .12, r * .12, 0, r); ctx.quadraticCurveTo(-r * .12, r * .12, 0, 0); }
  fill(ctx, col); ctx.restore();
}
function heart(ctx, x, y, s, col = PAL.pink) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .35);
  ctx.bezierCurveTo(x - s * .9, y - s * .25, x - s * .45, y - s * .95, x, y - s * .45);
  ctx.bezierCurveTo(x + s * .45, y - s * .95, x + s * .9, y - s * .25, x, y + s * .35); fill(ctx, col);
}
function puff(ctx, x, y, r, a = 1, col = '#fff', seed = 3) {
  if (a <= 0) return; const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  for (let i = 0; i < 6; i++) { const ang = R() * TAU, d = r * (.25 + R() * .5), rr = r * (.35 + R() * .3); const bx = x + Math.cos(ang) * d, by = y + Math.sin(ang) * d * .7; ctx.moveTo(bx + rr, by); ctx.arc(bx, by, rr, 0, TAU); }
  fill(ctx, col); ctx.restore();
}
function paw(ctx, x, y, s, col = PAL.sun, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col;
  ellipse(ctx, 0, s * .15, s * .45, s * .38); ctx.fill();
  [[-.5, -.28], [-.18, -.55], [.18, -.55], [.5, -.28]].forEach(([a, b]) => { ellipse(ctx, a * s, b * s, s * .17, s * .2); ctx.fill(); });
  ctx.restore();
}
// a label tag that hangs on the thing it names (name tag, place, term)
function tag(ctx, str, x, y, k = 1, o = {}) {
  if (k <= 0) return; const size = o.size || 46; const w = textW(ctx, str, size, { font: o.font || FONT.display }) + size * 1.1, h = size * 1.6;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.04);
  ctx.shadowColor = 'rgba(22,38,28,.28)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); fill(ctx, o.bg || PAL.paper); ctx.shadowColor = 'transparent';
  if (o.pin !== false) { circle(ctx, w / 2 - h * .42, 0, h * .13); fill(ctx, o.dot || PAL.tang); }
  text(ctx, str, o.pin !== false ? -h * .12 : 0, 2, size, { fill: o.col || PAL.ink, font: o.font || FONT.display });
  ctx.restore();
}
// a speech / thought bubble with text
function bubble(ctx, str, x, y, k = 1, o = {}) {
  if (k <= 0) return; const size = o.size || 58; const w = Math.max(textW(ctx, str, size) + size * 1.3, size * 2.4), h = size * 1.9;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(22,38,28,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rrect(ctx, -w / 2, -h / 2, w, h, h * .42); fill(ctx, o.bg || '#fff');
  poly(ctx, [[(o.tail ?? .25) * w - 30, h / 2 - 4], [(o.tail ?? .25) * w + 26, h / 2 - 4], [(o.tail ?? .25) * w + 40 * (o.tailDir ?? 1), h / 2 + 48]]); fill(ctx, o.bg || '#fff');
  ctx.shadowColor = 'transparent'; text(ctx, str, 0, 3, size, { fill: o.col || PAL.ink });
  ctx.restore();
}
function arrow(ctx, x1, y1, x2, y2, k = 1, col = PAL.sun, lw = 16) {
  if (k <= 0) return; const x = lerp(x1, x2, k), y = lerp(y1, y2, k); line(ctx, x1, y1, x, y, lw, col);
  const a = Math.atan2(y - y1, x - x1); poly(ctx, [[x + Math.cos(a) * lw * 1.6, y + Math.sin(a) * lw * 1.6], [x + Math.cos(a + 2.3) * lw * 2.2, y + Math.sin(a + 2.3) * lw * 2.2], [x + Math.cos(a - 2.3) * lw * 2.2, y + Math.sin(a - 2.3) * lw * 2.2]]); fill(ctx, col);
}
// a number that counts up and slams in, sitting ON the thing it measures
function bigNumber(ctx, value, x, y, t, a, o = {}) {
  const k = pop(t, a, .4); if (k <= 0) return; const cnt = o.count ? Math.round(lerp(o.from || 0, value, easeOut(inv(a, a + (o.countDur || .7), t)))) : value;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -.05);
  text(ctx, String(cnt) + (o.suffix || ''), 0, 0, o.size || 260, { font: FONT.poster, fill: o.fill || PAL.sun, dir: 'ltr', sw: o.sw ?? 0, stroke: o.stroke, shadow: 'rgba(22,38,28,.35)', blur: 30, sy: 12 });
  ctx.restore();
}

// ---------- real photos and video clips (store footage, product photos) ----------
// MEDIA({ shelf: 'media/shelf.jpg', walk: 'media/walk.mp4' }) in shots.js. Photos land in IMG[name];
// a clip is pre-split into frames by story.py (build/clips/<name>/00001.jpg ...) and fetched on demand.
const CLIP = {}, CLIP_MISSING = new Set();
function clipFrame(name, t) {
  const c = CLIP[name]; if (!c || !c.n) return null;
  let k = Math.floor(Math.max(0, t) * FPS);
  k = c.loop === false ? Math.min(k, c.n - 1) : k % c.n;
  const im = c.cache.get(k); if (im) return im;
  CLIP_MISSING.add(name + ':' + k);
  // nearest frame we already have, so a dry pass never draws a hole
  for (let d = 1; d < 8; d++) { const a = c.cache.get(k - d); if (a) return a; }
  return null;
}
// draw an image "cover"-fitted into a rounded box, with a slow Ken Burns push and optional paper frame
function photo(ctx, im, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const fr = o.frame ?? 0, r = o.r ?? 34;
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(22,38,28,.32)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; }
  if (fr) { rrect(ctx, -w / 2 - fr, -h / 2 - fr, w + 2 * fr, h + 2 * fr, r + fr); fill(ctx, o.frameCol || PAL.paper); }
  else { rrect(ctx, -w / 2, -h / 2, w, h, r); fill(ctx, PAL.kraft || '#E9D2AE'); }
  ctx.shadowColor = 'transparent';
  rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
  if (im) {
    const z = (o.zoom ?? 1.04) + (o.push ?? .025) * (o.lt || 0), s = Math.max(w / im.width, h / im.height) * z;
    const fx = o.fx ?? .5, fy = o.fy ?? .5;   // focal point 0..1
    const dw = im.width * s, dh = im.height * s;
    const ox = clamp(-dw * fx, w / 2 - dw, -w / 2), oy = clamp(-dh * fy, h / 2 - dh, -h / 2);
    ctx.drawImage(im, ox, oy, dw, dh);
  } else { text(ctx, 'חסרה תמונה', 0, 0, 44, { fill: PAL.ink, font: FONT.body }); }
  ctx.restore();
}
// a full-bleed photo/clip behind everything, darkened top and bottom so captions and hooks stay readable
function fullBleed(ctx, im, lt, o = {}) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  photo(ctx, im, 540, 960, W, H, { r: 0, shadow: false, lt, zoom: o.zoom ?? 1.06, push: o.push ?? .03, fx: o.fx, fy: o.fy });
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(10,30,20,.55)'); g.addColorStop(.28, 'rgba(10,30,20,0)'); g.addColorStop(.6, 'rgba(10,30,20,0)'); g.addColorStop(1, 'rgba(10,30,20,.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function clip(ctx, name, t, x, y, w, h, o = {}) { photo(ctx, clipFrame(name, t), x, y, w, h, Object.assign({ push: 0, zoom: 1 }, o)); }
function clipBleed(ctx, name, t, o = {}) { fullBleed(ctx, clipFrame(name, t), 0, Object.assign({ push: 0, zoom: 1 }, o)); }
// a catalogue shot (white background) cut out onto a colour disc: white disappears with multiply
function productDisc(ctx, im, x, y, d, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.k ?? 1, o.k ?? 1);
  shadow(ctx, 0, d * .52, d * .42, .25);
  circle(ctx, 0, 0, d / 2); fill(ctx, o.col || PAL.sun);
  if (im) { const s = d * (o.fit ?? .92) / Math.max(im.width, im.height); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); }
  ctx.restore();
}

// ---------- character life: beats, angle changes ----------
// squash-and-stretch that fires on each beat time (seconds inside the shot) and settles
function beat(lt, times, amp = 1) { let v = 0; for (const a of times) { const d = lt - a; if (d >= 0 && d < .5) v += Math.sin(d * 18) * Math.exp(-d * 7) * amp; } return v; }
// hop: returns a height (0..1) for little jumps on beat times
function hop(lt, times, d = .38) { let v = 0; for (const a of times) { const x = (lt - a) / d; if (x > 0 && x < 1) v = Math.max(v, Math.sin(x * Math.PI)); } return v; }
// camera angle presets that change mid-shot on a word: [[time, 'wide'|'close'|'low'|'dutch'|'face'], ...]
const ANGLES = { wide: { z: 0, dy: 0, r: 0 }, close: { z: .28, dy: -120, r: 0 }, face: { z: .55, dy: -300, r: 0 }, low: { z: .12, dy: 140, r: -.035 }, dutch: { z: .16, dy: -40, r: .07 } };
function angleCam(cam, lt, plan) {
  if (!plan || !plan.length) return cam; let cur = ANGLES[plan[0][1]] || ANGLES.wide, prev = cur, at = -9;
  for (const [t, a] of plan) if (lt >= t) { prev = cur; cur = ANGLES[a] || ANGLES.wide; at = t; }
  const k = backOut(inv(at, at + .22, lt));   // a fast snap, not a slow zoom
  return { ...cam, z: cam.z + lerp(prev.z, cur.z, k), y: cam.y + lerp(prev.dy, cur.dy, k), r: (cam.r || 0) + lerp(prev.r, cur.r, k) };
}

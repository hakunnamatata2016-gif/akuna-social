// ============================================================
//  Worlds and props, in the store's print palette.
//  Every background takes the camera so near and far layers move apart (parallax).
// ============================================================
const IMG = {};   // filled by main.js: IMG.logo, IMG.emblem
const _tint = {};
function tintedEmblem(col) {
  if (_tint[col]) return _tint[col]; const e = IMG.emblem; if (!e) return null;
  const c = document.createElement('canvas'); c.width = e.width; c.height = e.height; const x = c.getContext('2d');
  x.drawImage(e, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  return (_tint[col] = c);
}
// the brand supergraphic: the logo heart, huge, cropped, tone-on-tone
function supergraphic(ctx, cam, col, o = {}) {
  const em = tintedEmblem(col); if (!em) return;
  applyCam(ctx, cam, o.par ?? .25); ctx.save();
  ctx.translate(o.x ?? 760, o.y ?? 640); ctx.rotate(o.rot ?? .18); const w = o.w ?? 1500; ctx.drawImage(em, -w / 2, -w * em.height / em.width / 2, w, w * em.height / em.width);
  ctx.restore();
}
// a flat colour field that fills the frame at any zoom
function fieldBG(ctx, cam, col, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  if (o.halftone) { ctx.save(); ctx.globalAlpha = .1; ctx.fillStyle = PAL.ink; for (let y = 0; y < H; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); } ctx.restore(); }
  if (o.emblem !== false) supergraphic(ctx, cam, o.emblemCol || 'rgba(255,255,255,.07)', o.super || {});
}

// ---------- worlds ----------
function room(ctx, cam, t, o = {}) {
  const floorY = o.floor ?? 1350;
  applyCam(ctx, cam, .55);
  ctx.fillStyle = o.wall || PAL.wall; ctx.fillRect(-800, -800, 2700, floorY + 800);
  // wallpaper dots
  ctx.fillStyle = 'rgba(232,100,30,.08)'; for (let y = -600; y < floorY; y += 90) for (let x = -700; x < 1800; x += 90) { circle(ctx, x + (y / 90 % 2) * 45, y, 7); ctx.fill(); }
  if (o.window !== false) { const wx = o.wx ?? 760, wy = o.wy ?? 520; rrect(ctx, wx - 190, wy - 230, 380, 420, 26); fill(ctx, '#fff'); rrect(ctx, wx - 170, wy - 210, 340, 380, 14); fill(ctx, o.night ? '#24406B' : PAL.skyLite);
    if (!o.night) { drawCloudFlat(ctx, wx - 60 + (t * 8) % 60, wy - 80, 60); circle(ctx, wx + 90, wy - 120, 36); fill(ctx, PAL.sun); } else { circle(ctx, wx + 80, wy - 110, 30); fill(ctx, '#FFF0B8'); }
    line(ctx, wx, wy - 210, wx, wy + 170, 14, '#fff'); line(ctx, wx - 170, wy - 20, wx + 170, wy - 20, 14, '#fff'); }
  if (o.frame) { rrect(ctx, o.frame[0] - 90, o.frame[1] - 110, 180, 220, 10); fill(ctx, PAL.kraft); rrect(ctx, o.frame[0] - 70, o.frame[1] - 90, 140, 180, 6); fill(ctx, PAL.paper); heart(ctx, o.frame[0], o.frame[1] + 10, 40, PAL.tang); }
  applyCam(ctx, cam, .8);
  ctx.fillStyle = '#F0C9A4'; ctx.fillRect(-800, floorY - 18, 2700, 22);   // skirting
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.floorCol || '#E2B887'; ctx.fillRect(-800, floorY, 2700, 1500);
  ctx.strokeStyle = 'rgba(150,90,40,.18)'; ctx.lineWidth = 4; for (let x = -800; x < 1900; x += 160) { ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 180, floorY + 900); ctx.stroke(); }
  if (o.rug !== false) { ellipse(ctx, o.rugX ?? 540, floorY + 230, 430, 120); fill(ctx, o.rugCol || PAL.mint); ellipse(ctx, o.rugX ?? 540, floorY + 230, 360, 90); stroke(ctx, 'rgba(255,255,255,.6)', 8); }
}
function outdoor(ctx, cam, t, o = {}) {
  const hz = o.horizon ?? 1180;
  applyCam(ctx, cam, .05); const g = ctx.createLinearGradient(0, -400, 0, hz); g.addColorStop(0, o.top || '#7CCBF0'); g.addColorStop(1, o.bot || '#E3F5FC'); ctx.fillStyle = g; ctx.fillRect(-800, -900, 2700, hz + 900);
  applyCam(ctx, cam, .1); circle(ctx, o.sunX ?? 840, o.sunY ?? 330, 90); fill(ctx, PAL.sun); circle(ctx, o.sunX ?? 840, o.sunY ?? 330, 130); fill(ctx, 'rgba(255,200,61,.25)');
  applyCam(ctx, cam, .2); drawCloudFlat(ctx, 200 + t * 10, 300, 110); drawCloudFlat(ctx, 700 + t * 6, 560, 80);
  applyCam(ctx, cam, .45); ctx.beginPath(); ctx.moveTo(-800, hz); for (let x = -800; x <= 1900; x += 60) ctx.lineTo(x, hz - 70 - Math.sin(x * .004) * 60); ctx.lineTo(1900, hz + 400); ctx.lineTo(-800, hz + 400); fill(ctx, '#7FC795');
  applyCam(ctx, cam, 1); ctx.fillStyle = o.ground || '#5DB57A'; ctx.fillRect(-800, hz, 2700, 1600);
  ctx.fillStyle = 'rgba(10,77,44,.15)'; for (let i = 0; i < 40; i++) { const R = rng(i + 3); const x = -500 + R() * 2100, y = hz + 30 + R() * 700; poly(ctx, [[x, y], [x + 8, y - 26], [x + 16, y]]); ctx.fill(); }
}
function lab(ctx, cam, t, o = {}) {
  const floorY = o.floor ?? 1350;
  applyCam(ctx, cam, .5); ctx.fillStyle = o.wall || '#DDF1E6'; ctx.fillRect(-800, -800, 2700, floorY + 800);
  // shelves with flasks
  for (const sy of [430, 720]) { rrect(ctx, -60, sy, 1200, 22, 8); fill(ctx, PAL.kraft);
    for (let i = 0; i < 7; i++) { const x = 40 + i * 160, c = [PAL.sky, PAL.tang, PAL.leaf, PAL.sun][i % 4]; flask(ctx, x, sy, 60 + (i % 3) * 14, c); } }
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, floorY - 40, 1500, 60, 14); fill(ctx, '#FFFFFF'); ctx.fillStyle = PAL.forest; ctx.fillRect(-200, floorY + 20, 1500, 1400);
}
function drawCloudFlat(ctx, x, y, s, col = '#fff') {
  ctx.beginPath(); [[-1, .1, .5], [-.45, -.25, .62], [.2, -.35, .7], [.8, -.05, .5], [1.2, .2, .36]].forEach(([a, b, r]) => { ctx.moveTo(x + a * s + r * s, y + b * s); ctx.arc(x + a * s, y + b * s, r * s, 0, TAU); });
  ctx.rect(x - 1.2 * s, y + .05 * s, 2.5 * s, .42 * s); fill(ctx, col);
}

// ---------- props ----------
function flask(ctx, x, y, h, col) { const w = h * .7; ctx.beginPath(); ctx.moveTo(x - w * .18, y - h); ctx.lineTo(x - w * .18, y - h * .6); ctx.lineTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * .18, y - h * .6); ctx.lineTo(x + w * .18, y - h); ctx.closePath(); fill(ctx, 'rgba(255,255,255,.85)'); ctx.beginPath(); ctx.moveTo(x - w * .36, y - h * .25); ctx.lineTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * .36, y - h * .25); ctx.closePath(); fill(ctx, col); }
function table(ctx, x, y, w, o = {}) { rrect(ctx, x - w / 2, y, w, 34, 14); fill(ctx, o.top || '#C98B4E'); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x - w / 2 + 10, y + 26, w - 20, 8); for (const s of [-1, 1]) { rrect(ctx, x + s * (w / 2 - 60) - 14, y + 30, 28, o.legH ?? 420, 10); fill(ctx, o.leg || '#A86F3A'); } }
// birthday cake (slice: 0..1 cut out, candle flame flickers with t)
function cake(ctx, x, y, s, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shadow(ctx, 0, 0, 150); ellipse(ctx, 0, 0, 160, 34); fill(ctx, '#fff');                                         // plate
  rrect(ctx, -120, -150, 240, 150, 26); fill(ctx, '#F7C6CF');                                                       // sponge
  ctx.fillStyle = '#FFF4EA'; ctx.beginPath(); ctx.moveTo(-122, -150); for (let i = 0; i <= 8; i++) { const xx = -122 + i * 30.5; ctx.quadraticCurveTo(xx - 15, -110 + (i % 2) * 18, xx, -128); } ctx.lineTo(122, -160); ctx.lineTo(-122, -160); ctx.fill();
  ellipse(ctx, 0, -150, 122, 26); fill(ctx, '#FFF4EA');
  for (let i = 0; i < 9; i++) { const R = rng(i + 4); rrect(ctx, -90 + R() * 180, -162 + R() * 18, 12, 5, 2); fill(ctx, [PAL.sky, PAL.tang, PAL.leaf, PAL.sun][i % 4]); }
  if (o.slice) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; poly(ctx, [[0, -150], [130, -190], [130, 10], [0, 10]]); ctx.globalAlpha = clamp(o.slice); ctx.fill(); ctx.restore(); }
  if (o.candle !== false) { rrect(ctx, -9, -240, 18, 90, 6); fill(ctx, PAL.sky); for (let k = 0; k < 4; k++) line(ctx, -9, -228 + k * 22, 9, -236 + k * 22, 4, '#fff');
    const fl = 1 + Math.sin(t * 23) * .08 + Math.sin(t * 37) * .05; ctx.save(); ctx.translate(0, -248); ctx.scale(fl, 1 / fl); ellipse(ctx, 0, -14, 14, 26); fill(ctx, PAL.sun); ellipse(ctx, 0, -8, 7, 13); fill(ctx, '#fff'); ctx.restore();
    circle(ctx, 0, -258, 60); fill(ctx, 'rgba(255,200,61,.18)'); }
  ctx.restore();
}
function cakeSlice(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shadow(ctx, 0, 6, 80); poly(ctx, [[-70, 0], [80, 0], [80, -110], [-70, -40]]); fill(ctx, '#F7C6CF'); poly(ctx, [[-70, -40], [80, -110], [80, -128], [-74, -52]]); fill(ctx, '#FFF4EA'); ctx.restore(); }
// a generic tuna can (no brand)
function tunaCan(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadow(ctx, 0, 0, 120);
  rrect(ctx, -110, -90, 220, 90, 18); fill(ctx, '#C8D3DA'); rrect(ctx, -110, -76, 220, 58, 4); fill(ctx, PAL.sky);
  ctx.save(); ctx.translate(0, -47); ctx.beginPath(); ctx.ellipse(0, 0, 46, 20, 0, 0, TAU); fill(ctx, '#fff'); poly(ctx, [[40, 0], [62, -16], [62, 16]]); fill(ctx, '#fff'); ctx.restore();
  ellipse(ctx, 0, -90, 110, 26); fill(ctx, o.open ? '#E9A27A' : '#DDE4E8');
  if (o.open) { for (let i = 0; i < 8; i++) { const R = rng(i + 9); ellipse(ctx, -70 + R() * 140, -92 + R() * 10, 18, 7, R()); fill(ctx, '#F3B58E'); } }
  else { ellipse(ctx, 0, -90, 92, 20); stroke(ctx, '#B4C0C7', 4); rrect(ctx, 40, -100, 50, 14, 7); fill(ctx, '#B4C0C7'); }
  ctx.restore();
}
function bowl(ctx, x, y, s, food = PAL.ember) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadow(ctx, 0, 0, 120); ellipse(ctx, 0, -60, 110, 26); fill(ctx, food); ctx.beginPath(); ctx.moveTo(-120, -64); ctx.quadraticCurveTo(-100, 0, 0, 0); ctx.quadraticCurveTo(100, 0, 120, -64); ctx.closePath(); fill(ctx, PAL.sky); ellipse(ctx, 0, -64, 120, 24); stroke(ctx, '#1385B6', 10); ctx.restore(); }
function steak(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-90, 10); ctx.bezierCurveTo(-110, -70, 20, -90, 80, -40); ctx.bezierCurveTo(120, 0, 60, 60, -20, 50); ctx.closePath(); fill(ctx, '#D2574F'); ctx.beginPath(); ctx.moveTo(-60, 0); ctx.bezierCurveTo(-40, -40, 30, -50, 60, -20); stroke(ctx, '#F4D3C6', 12); circle(ctx, 30, 10, 18); fill(ctx, '#F4D3C6'); ctx.restore(); }
function sugarCube(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -40, -40, 80, 80, 10); fill(ctx, '#fff'); poly(ctx, [[-40, -40], [-20, -58], [58, -58], [40, -40]]); fill(ctx, '#EEF1F3'); poly(ctx, [[40, -40], [58, -58], [58, 22], [40, 40]]); fill(ctx, '#DFE5E9'); ctx.restore(); }
// a gene as a row of letter tiles; gap = [from, to] tiles that are missing, k = 0..1 how far they have fallen out
function geneStrip(ctx, x, y, n, t, o = {}) {
  const L = o.letters || 'ACGT', w = o.tile || 92, R = rng(o.seed || 7), gap = o.gap || [-1, -1];
  ctx.save(); ctx.translate(x - n * w / 2, y);
  for (let i = 0; i < n; i++) {
    const ch = L[Math.floor(R() * L.length)], col = { A: PAL.tang, C: PAL.sky, G: PAL.leaf, T: PAL.sun }[ch] || PAL.tang;
    let dy = 0, a = 1, rot = 0;
    if (i >= gap[0] && i <= gap[1]) { const k = clamp(o.fall || 0); dy = easeIn(k) * (700 + (i % 3) * 90); rot = k * (i % 2 ? 1.2 : -1.1); a = 1 - k * .6; }
    if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(i * w + w / 2, dy + Math.sin(t * 3 + i) * 4); ctx.rotate(rot);
    rrect(ctx, -w * .42, -w * .52, w * .84, w * 1.04, 14); fill(ctx, col);
    text(ctx, ch, 0, 4, w * .62, { fill: PAL.paper, font: FONT.poster, dir: 'ltr' });
    ctx.restore();
  }
  ctx.restore();
}
function magnifier(ctx, x, y, r, rot = -.6) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -14, r * .9, 28, r * 1.1, 12); fill(ctx, PAL.ink); circle(ctx, 0, 0, r); fill(ctx, 'rgba(190,230,247,.35)'); circle(ctx, 0, 0, r); stroke(ctx, PAL.ink, 20); ctx.restore(); }
function calendarPage(ctx, x, y, s, top, big, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -.05); ctx.shadowColor = 'rgba(22,38,28,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, -170, -190, 340, 380, 24); fill(ctx, '#fff'); ctx.shadowColor = 'transparent'; ctx.save(); rrect(ctx, -170, -190, 340, 380, 24); ctx.clip(); ctx.fillStyle = o.band || PAL.tang; ctx.fillRect(-170, -190, 340, 96); ctx.restore(); text(ctx, top, 0, -140, 52, { fill: PAL.paper }); text(ctx, big, 0, 40, 170, { font: FONT.poster, fill: PAL.ink, dir: 'ltr' }); ctx.restore(); }
function mapPin(ctx, x, y, s, col = PAL.tang) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadow(ctx, 0, 0, 40); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -50, -60, -80, -60, -120); ctx.arc(0, -120, 60, Math.PI, 0); ctx.bezierCurveTo(60, -80, 30, -50, 0, 0); fill(ctx, col); circle(ctx, 0, -122, 24); fill(ctx, PAL.paper); ctx.restore(); }
function questionMark(ctx, x, y, s, col = PAL.sun, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); text(ctx, '?', 0, 0, s, { font: FONT.poster, fill: col, dir: 'ltr', shadow: 'rgba(22,38,28,.25)' }); ctx.restore(); }
function tongueIcon(ctx, x, y, s, lit = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (lit > 0) { circle(ctx, 0, -40, 170 * lit); fill(ctx, `rgba(255,200,61,${.35 * lit})`); } ctx.beginPath(); ctx.moveTo(-90, -120); ctx.lineTo(90, -120); ctx.bezierCurveTo(100, 20, 50, 80, 0, 80); ctx.bezierCurveTo(-50, 80, -100, 20, -90, -120); fill(ctx, PAL.pink); line(ctx, 0, -110, 0, 10, 8, '#C9606A'); for (let i = 0; i < 10; i++) { const R = rng(i + 1); circle(ctx, -60 + R() * 120, -100 + R() * 140, 7); fill(ctx, lit > 0 && i % 2 ? PAL.sun : '#F2A0A8'); } ctx.restore(); }

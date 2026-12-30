// ============================================================
//  Compositor: timing from the voice, shots, transitions, motion blur,
//  "But" freeze, series badge, status tag, word-timed captions, end card, loop.
// ============================================================
// 22.12.2026 (Liron 18.12): no 2-sub-frame blur (double figure), end card 2.4 s, cuts by default
const LEAD = .18, TAIL = .3, END_DUR = window.END_DUR ?? 2.4, LOOP_X = .25, WHIP = .2, MBLUR = window.MBLUR ?? 1, DEF_TR = window.DEF_TR || 'cut';
const DEFS = window.__SHOTS || [], ENDDEF = window.__END || {}, SERIES_DEF = window.__SERIES || {};
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
const [bufA, ctxA] = mk(), [bufB, ctxB] = mk(), [bufP, ctxP] = mk();

// ---------- timing ----------
const LINES = [];
WORDS.forEach((w, i) => { (LINES[w.line] ||= { s: w.s, e: w.e, words: [] }); const L = LINES[w.line]; L.e = w.e; L.words.push(w); });
const VOICE_END = WORDS.length ? WORDS[WORDS.length - 1].e : 3;
const lineHelper = (li, shotStart) => {
  const L = LINES[li] || { s: shotStart, e: shotStart + 2, words: [] };
  const h = { s: L.s, e: L.e, ls: L.s - shotStart, le: L.e - shotStart, n: L.words.length };
  h.w = k => (L.words[Math.max(0, Math.min(L.words.length - 1, k))] || { s: L.s }).s;
  h.lw = k => h.w(k) - shotStart;
  const strip = s => s.replace(/[֑-ׇ*.,?!:;"'״׳-]/g, '');
  h.find = (str, after = 0) => { const k = L.words.findIndex((w, i) => i >= after && strip(w.w).includes(strip(str))); return (k < 0 ? L.s : L.words[k].s) - shotStart; };
  return h;
};
const SHOTS = DEFS.map((d, i) => ({ ...d, idx: i, lines: Array.isArray(d.line) ? d.line : [d.line] }));
SHOTS.forEach((s, i) => { s.start = i === 0 ? 0 : Math.max(0, (LINES[s.lines[0]]?.s ?? 0) - LEAD); });
SHOTS.forEach((s, i) => { s.end = i < SHOTS.length - 1 ? SHOTS[i + 1].start : VOICE_END + TAIL; s.L = lineHelper(s.lines[0], s.start); s.LL = s.lines.map(li => lineHelper(li, s.start)); });
const END_START = SHOTS.length ? SHOTS[SHOTS.length - 1].end : VOICE_END + TAIL;
const DUR = END_START + END_DUR, TOTAL_FRAMES = Math.round(DUR * FPS);

// ---------- sound cues (exported for audio_mix.py) ----------
const CUES = [];
const cue = (t, k, g = 1) => { if (isFinite(t)) CUES.push({ t: +t.toFixed(3), k, g }); };
SHOTS.forEach((s, i) => {
  if (i > 0 && (SHOTS[i - 1].tr || DEF_TR) === 'whip') cue(s.start - .12, 'whoosh', .8);
  if (s.but) cue(s.start + .02, 'scratch', 1);
  if (s.tag && (i === 0 || s.tag !== SHOTS[i - 1].tag)) cue(s.start + .25, 'tick', .7);
  if (s.cues) for (const [lt, k, g] of s.cues(s.L, s)) cue(s.start + lt, k, g ?? 1);
});
for (const w of WORDS) if (w.key) cue(w.s - .02, 'tick', .5);
cue(0, 'mrrp', 1);   // Matata's signature chirp at 0.0, the same in every reel (playbook 1.3)
cue(END_START + .2, 'pop', 1); cue(END_START + .55, 'tick', .6); cue(END_START + .8, 'tick', .6); cue(END_START + 1.05, 'ding', .8);

// ---------- captions: 1-2 word chunks, key word in yellow ----------
const strip = s => s.replace(/[֑-ׇ]/g, '').replace(/[*]/g, '').replace(/[.,!:;"]/g, '').replace(/[?]/g, '?');
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1], shot = SHOTS.find(s => s.lines.includes(w.line));
    if (shot && shot.captions === false) { cur = null; return; }
    const txt = strip(w.w); if (!txt) return;
    const brk = !cur || cur.words.length >= (SERIES_DEF.phrases ? 4 : 2) || (cur.len + txt.length) > (SERIES_DEF.phrases ? 17 : 11) || /[.,?!:]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line) || (!SERIES_DEF.phrases && (w.key || cur.words.some(x => x.key)));
    if (brk) { cur = { words: [{ t: txt, key: !!w.key }], len: txt.length, s: w.s, e: w.e }; ch.push(cur); }
    else { cur.words.push({ t: txt, key: !!w.key }); cur.len += txt.length + 1; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .45 ? n.s : c.e + .22; });
  return ch;
})();
const EDITORIAL = SERIES_DEF.look === 'editorial';   // quieter, less 'template' look (6.12.2026)
function drawCaption(ctx, t) {
  if (t >= END_START) return;
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return; if (SHOTS[shotIndex(t)].captions === false) return;   // a caption never spills over the cut
  const k = clamp((t - c.s) / .12), sc = EDITORIAL ? .94 + .06 * easeOut(k) : .78 + .22 * backOut(k), size = EDITORIAL ? 86 : 94;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, SHOTS[shotIndex(t)].capY || 1338); ctx.scale(sc, sc);
  const widths = c.words.map(w => textW(ctx, w.t, size)), gap = size * .42, total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  if (SERIES_DEF.plate) { rrect(ctx, -total / 2 - 38, -66, total + 76, 138, 34); fill(ctx, 'rgba(8,30,18,.78)'); }   // readable on light fur / fabric
  let x = total / 2;   // RTL: first word on the right
  c.words.forEach((w, i) => {
    const cx = x - widths[i] / 2;
    if (EDITORIAL) {   // editorial look: no fat outline, a soft shadow, the key word gets an underline instead of a sticker glow
      text(ctx, w.t, cx, 0, size, { fill: w.key ? PAL.sun : '#fff', shadow: 'rgba(10,25,18,.75)', blur: 26, sy: 4 });
      if (w.key) { rrect(ctx, cx - widths[i] / 2, size * .52, widths[i], 10, 5); fill(ctx, PAL.sun); }
    } else
    text(ctx, w.t, cx, 0, size, { fill: w.key ? PAL.sun : '#fff', sw: 18, stroke: PAL.ink, shadow: 'rgba(0,0,0,.45)', blur: 20, sy: 6 });
    x -= widths[i] + gap;
  });
  ctx.restore();
}

// ---------- series badge + status tag ----------
function drawBadge(ctx, t, s) {
  const str = SERIES_DEF.badge || 'הידעתם?';
  if (EDITORIAL) { const k = easeOut(inv(.3, .8, t)); if (k <= 0) return; const sz = 40, tw = textW(ctx, str, sz, { font: FONT.body });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; text(ctx, str, 984 - tw / 2, 258, sz, { font: FONT.body, fill: s && s.dark ? PAL.cream : PAL.ink });
    rrect(ctx, 984 - tw, 284, tw * k, 4, 2); fill(ctx, PAL.tang); ctx.restore(); return; }
  const size = 46, w = textW(ctx, str, size) + 64, h = 78;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(960 - w / 2, 262); ctx.rotate(-.03);
  ctx.shadowColor = 'rgba(22,38,28,.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); fill(ctx, PAL.tang); ctx.shadowColor = 'transparent';
  text(ctx, str, 0, 3, size, { fill: PAL.paper }); ctx.restore();
}
function drawStatus(ctx, t, s) {
  if (EDITORIAL || !s || !s.tag || s.idx === 0) return; const i = s.idx, changed = i === 1 || SHOTS[i - 1].tag !== s.tag;
  const k = changed ? backOut(inv(s.start + .15, s.start + .5, t)) : 1; if (k <= 0) return;
  const size = 40, w = textW(ctx, s.tag, size, { font: FONT.body }) + 50, h = 66;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(960 - w / 2, 356); ctx.scale(1, k);
  rrect(ctx, -w / 2, -h / 2, w, h, 16); fill(ctx, 'rgba(255,244,234,.94)');
  text(ctx, s.tag, 0, 3, size, { fill: PAL.forest, font: FONT.body, weight: 700 }); ctx.restore();
}

// ---------- brand bug: the logo heart + name, small and elegant, top left, the whole reel ----------
function drawBrand(ctx, t) {
  if (SERIES_DEF.brand === false) return;
  const bf = SERIES_DEF.brandFrom || 0, k = easeOut(inv(bf + .15, bf + .6, t)); if (k <= 0) return;
  const str = 'אקונה מטטה', size = 36, tw = textW(ctx, str, size), ih = 50, h = 70, w = tw + ih + 58;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.translate(96 + w / 2 - (1 - k) * 30, 262);
  ctx.shadowColor = 'rgba(22,38,28,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); fill(ctx, 'rgba(255,244,234,.95)'); ctx.shadowColor = 'transparent';
  if (IMG.emblem) { const e = IMG.emblem, ew = ih * e.width / e.height; ctx.drawImage(e, -w / 2 + 18, -ih / 2, ew, ih); }
  text(ctx, str, w / 2 - 22 - tw / 2, 3, size, { fill: PAL.forest });
  ctx.restore();
}

// ---------- punch: a quick zoom hit on every *key* word, so the picture reacts to the voice ----------
const PUNCH_T = WORDS.filter(w => w.key).map(w => w.s);
function punch(t) { if (SERIES_DEF.punch !== true) return 0; let v = 0; for (const a of PUNCH_T) { const d = t - a + .04; if (d > 0 && d < .45) v = Math.max(v, d < .07 ? d / .07 : Math.exp(-(d - .07) * 9)); } return v; }

// ---------- grade: vignette + paper grain ----------
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 110; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }
let GRAIN_PAT = null; const BL = document.createElement('canvas'); BL.width = 270; BL.height = 480; const BLc = BL.getContext('2d');
function grade(ctx, f) {
  // small bloom + warm-light / teal-shadow split (references/library/04 recipe 4). SERIES({ grade: false }) turns it off
  if (SERIES_DEF.grade !== false) { BLc.filter = 'brightness(.75) contrast(2.6) blur(7px)'; BLc.drawImage(ctx.canvas, 0, 0, 270, 480); BLc.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .10; ctx.drawImage(BL, 0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .14; const lg = ctx.createLinearGradient(0, 0, W, H); lg.addColorStop(0, '#FFE2B0'); lg.addColorStop(1, '#1F4A4A'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 900, 520, 540, 960, 1280); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(22,38,28,.26)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // static paper grain: a moving grain doubles the file size for no visible gain on a phone
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .07; ctx.fillStyle = GRAIN_PAT || (GRAIN_PAT = ctx.createPattern(grains[0], 'repeat')); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------- shots ----------
function drawShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t, s.L, s); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
}
// shot with motion blur: average of sub-frames inside one frame interval
function shotFrame(i, t, dst) {
  drawShot(dst.getContext('2d'), i, t);
  if (MBLUR > 1 && t - .5 / FPS >= SHOTS[i].start) {
    drawShot(ctxB, i, t - .5 / FPS);
    const d = dst.getContext('2d'); d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = .5; d.drawImage(bufB, 0, 0); d.restore();
  }
}
function shotIndex(t) { let i = SHOTS.findIndex(s => t >= s.start && t < s.end); return i < 0 ? SHOTS.length - 1 : i; }
function blitWhip(src, dx, blur) {
  const n = blur > 2 ? 9 : 1; out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
function composeStory(t, f) {
  const i = shotIndex(t), s = SHOTS[i], prev = SHOTS[i - 1];
  out.setTransform(1, 0, 0, 1, 0, 0); out.filter = 'none'; out.globalAlpha = 1;
  // "But": hold the previous shot's last frame, desaturated, then the new shot fades its colour back in
  if (SERIES_DEF.greyBut === true && s.but && prev && t - s.start < .38) {
    shotFrame(i - 1, prev.end - 1e-3, bufA);
    out.filter = 'grayscale(1) brightness(.82)'; out.drawImage(bufA, 0, 0); out.filter = 'none';
  } else {
    shotFrame(i, t, bufA);
    let dx = 0, blur = 0;
    if ((s.tr || DEF_TR) === 'whip' && i < SHOTS.length - 1 && t > s.end - WHIP) { const p = easeIn((t - (s.end - WHIP)) / WHIP); dx = -p * 440; blur = p * 280; }
    if (prev && (prev.tr || DEF_TR) === 'whip' && t < s.start + WHIP) { const p = 1 - easeOut((t - s.start) / WHIP); dx = p * 440; blur = p * 280; }
    if (s.but && SERIES_DEF.greyBut === true) { const g = 1 - easeOut(inv(s.start + .38, s.start + 1.6, t)); out.filter = `grayscale(${g.toFixed(3)})`; }
    const pz = 1 + .065 * punch(t) * (s.punch === false ? 0 : 1);
    if (pz > 1.001) { out.save(); out.translate(540, 900); out.scale(pz, pz); out.translate(-540, -900); blitWhip(bufA, dx, blur); out.restore(); }
    else blitWhip(bufA, dx, blur);
    out.filter = 'none';
    if (prev && prev.tr === 'flash' && t < s.start + .2) { out.fillStyle = `rgba(255,255,255,${1 - (t - s.start) / .2})`; out.fillRect(0, 0, W, H); }
  }
  grade(out, f); drawBrand(out, t); if (s.badge !== false) drawBadge(out, t, s); drawStatus(out, t, s); drawCaption(out, t);
}

// ---------- end card: last scene dims + blurs, logo card springs in, three staggered lines, slow push ----------
function composeEnd(t, f) {
  const lt = t - END_START, last = SHOTS.length - 1;
  shotFrame(last, END_START - 1e-3, bufA);
  out.setTransform(1, 0, 0, 1, 0, 0);
  const d = easeOut(inv(0, .5, lt)); out.filter = `blur(${(d * 30).toFixed(1)}px) brightness(${(1 - d * .6).toFixed(3)})`;
  const z = 1 + lt * .02; out.save(); out.translate(540, 960); out.scale(z, z); out.translate(-540, -960); out.drawImage(bufA, 0, 0); out.restore(); out.filter = 'none';
  const push = 1 + lt * .012; out.save(); out.translate(540, 960); out.scale(push, push); out.translate(-540, -960);
  const kb = fadeIn(lt, .05, .3); if (ENDDEF.bridge && kb > 0) { out.globalAlpha = kb; text(out, ENDDEF.bridge, 540, 470 + (1 - kb) * 30, 70, { fill: '#fff', shadow: 'rgba(0,0,0,.4)' }); out.globalAlpha = 1; }
  const kc = pop(lt, .12, .45);
  if (kc > 0) {
    out.save(); out.translate(540, 1000); out.scale(kc, kc); out.rotate(-.02 * (1 - kc));
    out.shadowColor = 'rgba(0,0,0,.35)'; out.shadowBlur = 40; out.shadowOffsetY = 18; rrect(out, -410, -420, 820, 840, 56); fill(out, PAL.paper); out.shadowColor = 'transparent';
    if (IMG.logo) { const lw = 440, lh = lw * IMG.logo.height / IMG.logo.width; out.drawImage(IMG.logo, -lw / 2, -395, lw, lh); }
    const L = (ENDDEF.lines || []).slice(0, 2);
    L.forEach((str, k) => { const a = fadeIn(lt, .22 + k * .12, .25); if (a <= 0) return; out.globalAlpha = a; text(out, str, 0, 10 + k * 78 + (1 - a) * 20, 56, { fill: k ? PAL.tang : PAL.leaf }); out.globalAlpha = 1; });
    // where: pin + address, always Netanya
    const ya = L.length > 1 ? 178 : 110, aa = fadeIn(lt, .45, .25);
    if (aa > 0) { out.globalAlpha = aa; const adr = ENDDEF.address || 'ויצמן 24, נתניה', aw = textW(out, adr, 50, { font: FONT.body });
      mapPin(out, aw / 2 + 40, ya + 26, .4, PAL.tang); text(out, adr, -12, ya, 50, { fill: PAL.ink, font: FONT.body, weight: 700 }); out.globalAlpha = 1; }
    // the action: a green WhatsApp button that pulses
    const ab = pop(lt, .58, .4);
    if (ab > 0) { const pulse = 1 + .035 * Math.sin(Math.max(0, lt - 1.3) * 7), cta = ENDDEF.cta || 'וואטסאפ 052-5284448';
      out.save(); out.translate(0, ya + 128); out.scale(ab * pulse, ab * pulse);
      out.shadowColor = 'rgba(7,139,69,.45)'; out.shadowBlur = 24; out.shadowOffsetY = 8; rrect(out, -300, -50, 600, 100, 50); fill(out, PAL.leaf); out.shadowColor = 'transparent';
      text(out, cta, 0, 4, 46, { fill: '#fff' }); out.restore(); }
    out.restore();
  }
  const as = fadeIn(lt, .8, .3); if (as > 0) { out.globalAlpha = as; text(out, ENDDEF.site || 'a-matata.co.il · משלוחים לכל השרון', 540, 1488, 40, { fill: '#fff', font: FONT.body, weight: 700, shadow: 'rgba(0,0,0,.5)' }); out.globalAlpha = 1; }
  out.restore();
  grade(out, f);
  // seamless loop: the last moments dissolve into frame 0
  const lx = inv(DUR - LOOP_X, DUR, t);
  if (lx > 0) { composeStoryTo(bufP, 0); out.globalAlpha = easeIn(lx); out.drawImage(bufP, 0, 0); out.globalAlpha = 1; }
}
function composeStoryTo(dst, f) { const keep = out.getImageData(0, 0, W, H); composeStory(f / FPS, f); dst.getContext('2d').drawImage(canvas, 0, 0); out.putImageData(keep, 0, 0); }

function renderFrame(f) { const t = f / FPS; if (t >= END_START) composeEnd(t, f); else composeStory(t, f); }
window.renderFrame = renderFrame;
function loadClip(key) { const [n, k] = key.split(':'), c = CLIP[n]; return new Promise(ok => { const i = new Image(); i.onload = () => { c.cache.set(+k, i); if (c.cache.size > 120) c.cache.delete(c.cache.keys().next().value); ok(); }; i.onerror = () => { c.cache.set(+k, null); ok(); }; i.src = c.dir + String(+k + 1).padStart(5, '0') + '.jpg'; }); }
window.renderAsync = async f => { for (let k = 0; k < 3; k++) { CLIP_MISSING.clear(); renderFrame(f); if (!CLIP_MISSING.size) return; await Promise.all([...CLIP_MISSING].map(loadClip)); } };
window.grab = (q = .95) => canvas.toDataURL('image/jpeg', q);
window.STORY = { dur: DUR, frames: TOTAL_FRAMES, fps: FPS, voiceEnd: VOICE_END, endStart: END_START,
  spans: SHOTS.map(s => ({ s: s.start, e: s.end, line: s.lines[0], but: !!s.but, tr: s.tr || DEF_TR, tag: s.tag || '' })),
  cues: CUES.sort((a, b) => a.t - b.t), chunks: CHUNKS.map(c => ({ s: c.s, e: c.e, text: c.words.map(w => w.t).join(' ') })) };

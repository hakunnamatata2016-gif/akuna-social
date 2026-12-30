// Closed-form animation helpers (pure functions of t, any frame order). Sources: references/library/02-animation.md
const Anim = (() => {
  const TAU = Math.PI * 2, F = 1 / 30;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const eOut = u => 1 - Math.pow(1 - u, 3), eIn = u => u * u * u;
  const eIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const smooth = u => u * u * (3 - 2 * u);
  const rnd = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

  // ---- קפיצים ----
  // יחס ריסון כך שאחרי sec שניות נשאר left מהתנודה (freq ב-Hz)
  const zetaFor = (left, sec, freq) => -Math.log(left) / (TAU * freq * sec);
  // קפיצה מ-from ל-to שמתחילה בזמן a. zeta<1 חורג, 1 קריטי, >1 איטי
  function springStep(t, a, { from = 0, to = 1, freq = 2.5, zeta = .45, v0 = 0 } = {}) {
    const d = t - a; if (d <= 0) return from;
    const w = TAU * freq, x0 = from - to;
    if (Math.abs(zeta - 1) < 1e-4) return to + Math.exp(-w * d) * (x0 + (v0 + w * x0) * d);
    if (zeta < 1) { const al = w * Math.sqrt(1 - zeta * zeta); return to + Math.exp(-zeta * w * d) * (x0 * Math.cos(al * d) + (v0 + zeta * w * x0) / al * Math.sin(al * d)); }
    const r = w * Math.sqrt(zeta * zeta - 1), z1 = -w * zeta - r, z2 = -w * zeta + r, c1 = (v0 - x0 * z2) / (z1 - z2);
    return to + c1 * Math.exp(z1 * d) + (x0 - c1) * Math.exp(z2 * d);
  }
  // כמה יעדים ברצף, גם אם הקודם עוד לא נרגע: steps = [[time, target], ...]
  function springTrack(t, start, steps, o = {}) {
    let v = start, prev = start;
    for (const [a, to] of steps) { v += (to - prev) * springStep(t, a, { freq: o.freq, zeta: o.zeta }); prev = to; }
    return v;
  }
  // קפיץ שעוקב אחרי כל פונקציה f(t). f חייבת לעבוד גם בזמן שלילי (kf עובד)
  function springFollow(f, t, { freq = 2.2, zeta = .4, n = 96 } = {}) {
    const w = TAU * freq, T = 8 / (Math.min(zeta, 1) * w), dt = T / n, under = zeta < .999, al = under ? w * Math.sqrt(1 - zeta * zeta) : 0;
    let sum = 0, tot = 0;
    for (let i = 0; i < n; i++) { const s = (i + .5) * dt, h = under ? Math.exp(-zeta * w * s) * Math.sin(al * s) : s * Math.exp(-w * s); sum += h * f(t - s); tot += h; }
    return sum / tot;
  }
  // שרשרת (זנב): n ערכים מהבסיס לקצה. lag = עיכוב נוסף בשניות עד הקצה (הקפיץ עצמו מוסיף עוד כ-4 פריימים)
  function chainFollow(f, t, n, { lag = .2, freq = 2.4, tipFreq = 1.5, zeta = .4, gain = 1.25 } = {}) {
    return Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0; return springFollow(f, t - lag * k, { freq: freq + (tipFreq - freq) * k, zeta }) * (1 + (gain - 1) * k); });
  }

  // ---- הכנה, מהלך, חריגה, התייצבות (פריימים). מחזיר מפתחות ל-kf ----
  function popKeys(a, from, to, { antic = .15, anticF = 6, moveF = 4, over = .08, settleF = 7 } = {}) {
    const d = to - from, t1 = a + anticF * F, t2 = t1 + moveF * F, t3 = t2 + settleF * F;
    return [[a, from], [t1, from - d * antic, eOut], [t2, to + d * over, eIO], [t3, to, eIO]];
  }

  // ---- עיניים ----
  // סגירת עפעף 0..1. ברירת מחדל 9 פריימים: 2.5 סגירה, 1.5 סגור, 5 פתיחה מאטה
  function blinkAt(t, a, { closeF = 2.5, holdF = 1.5, openF = 5, amount = 1 } = {}) {
    const f = (t - a) / F; if (f <= 0 || f >= closeF + holdF + openF) return 0;
    if (f < closeF) return amount * smooth(f / closeF);
    if (f < closeF + holdF) return amount;
    return amount * (1 - eOut((f - closeF - holdF) / openF));
  }
  const DIRS = [[0, 15.54], [45, 6.46], [90, 17.69], [135, 7.44], [180, 16.8], [225, 7.89], [270, 20.38], [315, 7.79]];
  const MODES = { listen: [7.9, .43], talk: [3.1, .93], think: [.5, .7] }; // [מבט למצלמה, מבט הצידה] בשניות; think שלנו
  // [x, y] במעלות כפול scale, y חיובי = למעלה. seed קבוע = אותה תנועה בכל רינדור
  function eyeDarts(t, { seed = 1, mode = 'talk', scale = 1, max = 22, start = 0, home = null, away = null } = {}) {
    const R = rnd(seed), [h0, a0] = MODES[mode]; let T = start, p = [0, 0], out = false;
    for (let i = 0; i < 4000; i++) {
      T += Math.max(.2, (out ? (away ?? a0) : (home ?? h0)) * (.5 + R()));
      let q = [0, 0];
      if (!out) { let r = R() * 99.99, ang = 0; for (const [g, w] of DIRS) { ang = g; if ((r -= w) <= 0) break; } const m = Math.min(max, Math.max(2, -6.9 * Math.log(1 - R()))); q = [m * Math.cos(ang * TAU / 360), m * Math.sin(ang * TAU / 360)]; }
      if (t <= T) break;
      const D = .025 + .0024 * Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (t < T + D) { const u = smooth((t - T) / D); p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; break; }
      p = q; T += D; out = !out;
    }
    return [p[0] * scale, p[1] * scale];
  }
  // "חושב ואז זז": עיניים, ראש, גוף, שקיעה באמצע ומצמוץ. eyes/head/body = 0..1 מהדרך ליעד
  function headTurn(t, a, { eyeLeadF = 3, bodyLagF = 3, dip = .06, freq = 2.6, zeta = .7 } = {}) {
    const h = a + eyeLeadF * F, head = springStep(t, h, { freq, zeta });
    return { eyes: eOut(cl((t - a) / (2 * F))), head, body: springStep(t, h + bodyLagF * F, { freq: freq * .7, zeta: .9 }), nod: dip * Math.sin(Math.PI * cl(head)), blink: blinkAt(t, h) };
  }

  // ---- הליכה ----
  const GAITS = { walk: { ipsi: .27, fore: .62, hind: .59 }, sneak: { ipsi: .25, fore: .7, hind: .68 }, trot: { ipsi: .5, fore: .48, hind: .48 } }; // duty של sneak ו-trot: הערכה שלנו
  // dist = המרחק שהגוף עבר, stride = אורך מחזור באותן יחידות. x = מיקום הכף מול המפרק, y = גובה
  function catGait(dist, { stride = .52, lift = .05, gait = 'walk' } = {}) {
    const g = GAITS[gait], ph = dist / stride, out = {};
    for (const [k, off, duty] of [['LH', 0, g.hind], ['LF', g.ipsi, g.fore], ['RH', .5, g.hind], ['RF', .5 + g.ipsi, g.fore]]) {
      const p = (((ph - off) % 1) + 1) % 1, half = duty * stride / 2, st = p < duty, u = st ? p / duty : (p - duty) / (1 - duty);
      out[k] = { phase: p, stance: st, x: st ? half - 2 * half * u : -half + 2 * half * smooth(u), y: st ? 0 : lift * Math.sin(Math.PI * Math.pow(u, .8)) };
    }
    out.body = { bob: Math.cos(2 * TAU * ph) * lift * .15, roll: Math.sin(TAU * ph) * .03, yaw: Math.sin(TAU * ph + .6) * .04 };
    return out;
  }

  // ---- צורה וזמן ----
  const squash = s => { const k = 1 / Math.sqrt(s); return [k, s, k]; }; // s>1 מתיחה, s<1 מעיכה
  const onTwos = (t, n = 2, fps = 30) => Math.floor(Math.floor(t * fps + 1e-6) / n) * n / fps; // להעביר לדמות בלבד
  // מתיחה לאורך כיוון התנועה לפי המרחק שנעבר בפריים, ביחס לגודל האובייקט
  function smear(pos, t, { size = 1, k = .6, max = 1.6 } = {}) {
    const a = pos(t - F / 2), b = pos(t + F / 2), d = b.map((v, i) => v - a[i]), L = Math.hypot(...d);
    return { s: Math.min(max, 1 + k * L / size), dir: L ? d.map(v => v / L) : d.map(() => 0) };
  }
  const breathe = (t, { sec = 2.6, amp = .015 } = {}) => { const p = ((t / sec) % 1 + 1) % 1; return 1 + amp * (p < .4 ? smooth(p / .4) : 1 - smooth((p - .4) / .6)); };

  return { zetaFor, springStep, springTrack, springFollow, chainFollow, popKeys, blinkAt, eyeDarts, headTurn, catGait, squash, onTwos, smear, breathe };
})();

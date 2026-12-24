// ============================================================
//  MATATA — the articulated host cat (24.12.2026), built from references/animation-masterclass.md.
//  Four jointed legs with IK and world-locked feet (a foot planner: no sliding), a spine that squashes at constant
//  volume, a sprung tail / ears / bandana (second-order dynamics, 8 sub-steps a frame), real eyelids and 3-frame eye darts.
//  The whole shot is simulated once (bake) and frames are read from it, so any frame can be rendered in any order.
//
//    const CAT = MATATA.make();
//    CAT.play('s1', dur, lt, driver);      // inside draw(); driver = { S, y0, path, jumps, yaw, sit, head:[yaw,pitch,roll], ... }
//  driver channels are numbers or functions of lt. path: [[t, x, z], ...]; jumps: [{ t, d, to:[x, z], y, h, prep }]
// ============================================================
const MATATA = (() => {
  const T = R3.T, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const smooth = u => u * u * (3 - 2 * u);
  const FS = 60, SUB = 4;                                                       // stored samples / s, sub-steps per sample (240 Hz)

  // ---------- second-order dynamics (masterclass, video 2, 8:55 + the 13:08 stability clamp) ----------
  function spring(f, z, r, x0) {
    const k1 = z / (Math.PI * f), k2 = 1 / Math.pow(2 * Math.PI * f, 2), k3 = r * z / (2 * Math.PI * f); let xp = x0, y = x0, yd = 0;
    return (h, x) => { const xd = (x - xp) / h; xp = x; y += h * yd; yd += h * (x + k3 * xd - y - k1 * yd) / Math.max(k2, 1.1 * (h * h / 4 + h * k1 / 2)); return y; };
  }
  // an eye dart: old look -> one frame at 95% -> there (video 4, 5:00). keys: [[t, x, y], ...]
  function dart(lt, keys) { let k = 0; while (k < keys.length - 1 && lt >= keys[k + 1][0]) k++; const a = keys[Math.max(0, k - 1)], b = keys[k];
    if (k === 0) return [b[1], b[2]]; const u = lt - b[0] < 1 / 30 ? .95 : 1; return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }

  // ---------- skinned tube: a surface swept along points; side = the constant side axis ----------
  function tube(N, segs, mat) {
    const geo = new T.BufferGeometry(), pos = new Float32Array((N + 1) * (segs + 1) * 3), uv = new Float32Array((N + 1) * (segs + 1) * 2), idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= segs; j++) { const o = (i * (segs + 1) + j) * 2; uv[o] = j / segs; uv[o + 1] = i / N;
      if (i < N && j < segs) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    const t = V3(), n = V3(), p = V3();
    m.sweep = (pts, rad, side) => {                                              // rad(v) -> [rx, ry]
      const c = new T.CatmullRomCurve3(pts, false, 'centripetal');
      for (let i = 0; i <= N; i++) { const v = i / N, vv = (1 - Math.cos(Math.PI * v)) / 2 * .6 + v * .4;
        c.getPoint(vv, p); c.getTangent(vv, t); n.crossVectors(t, side).normalize(); const s2 = V3().crossVectors(n, t).normalize(), [rx, ry] = rad(vv);
        for (let j = 0; j <= segs; j++) { const a = -Math.PI / 2 + 2 * Math.PI * j / segs, cs = Math.cos(a) * rx, sn = Math.sin(a) * ry, o = (i * (segs + 1) + j) * 3;
          pos[o] = p.x + s2.x * cs + n.x * sn; pos[o + 1] = p.y + s2.y * cs + n.y * sn; pos[o + 2] = p.z + s2.z * cs + n.z * sn;
          uv[(i * (segs + 1) + j) * 2 + 1] = vv; } }
      geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; geo.computeVertexNormals();
      const nr = geo.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (segs + 1), b = a + segs, x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, z) || 1; nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l); }
    };
    return m;
  }
  const cap = (v, p = 5) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * v - 1), p)));
  const prof = (v, K) => kf(v, K, smooth);

  // ---------- materials ----------
  const lin = c => new T.Color(c).convertSRGBToLinear();                          // r149 keeps hex colours unconverted: without this every untextured surface looks washed out
  const linearize = o => { o.traverse(m => { for (const x of [].concat(m.material || [])) if (x.color && !x.map && !x.userData.lin) { x.color.convertSRGBToLinear(); x.userData.lin = 1; } }); return o; };
  const ORANGE = '#E0671A', DARK = 'rgba(150,56,8,', CREAM = '#FBEAD5';
  function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  const furBump = canvasTex(256, 256, (g, w, h) => { const R = rng(12); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, l = 6 + R() * 10; g.strokeStyle = R() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 3, y + l); g.stroke(); } });
  furBump.encoding = T.LinearEncoding; furBump.wrapS = furBump.wrapT = T.RepeatWrapping;
  const fur = (o = {}) => { const b = furBump.clone(); b.needsUpdate = true; b.repeat.set(...(o.rep || [5, 4])); return new T.MeshPhysicalMaterial({ color: o.map ? '#FFFFFF' : lin(o.color || ORANGE), map: o.map || null, roughness: .82, sheen: .45, sheenColor: new T.Color('#FFC48A'), sheenRoughness: .5, bumpMap: b, bumpScale: .0035, envMapIntensity: .75 }); };
  const bodyTex = canvasTex(1024, 1024, (g, w, h) => {                          // u: belly 0 .. back .5 .. belly 1;  v (up in the canvas = front): rump 0 .. chest 1
    g.fillStyle = ORANGE; g.fillRect(0, 0, w, h); const Y = v => (1 - v) * h;
    for (const [v, len, th] of [[.14, .26, .022], [.26, .3, .026], [.38, .27, .024], [.5, .31, .027], [.62, .27, .024], [.74, .22, .02]]) for (const s of [-1, 1]) {
      const x0 = w * .5, x1 = w * (.5 + s * len), y = Y(v); g.fillStyle = DARK + '.62)'; g.beginPath(); g.moveTo(x0, y - th * h); g.quadraticCurveTo((x0 + x1) / 2, y - th * h * 1.5, x1, y + h * .025); g.quadraticCurveTo((x0 + x1) / 2, y + th * h * .5, x0, y + th * h); g.fill(); }
    g.fillStyle = DARK + '.45)'; g.fillRect(w * .485, Y(.86), w * .03, h * .8);
    for (const s of [0, 1]) { const gr = g.createLinearGradient(s ? w : 0, 0, s ? w * .8 : w * .2, 0); gr.addColorStop(0, CREAM); gr.addColorStop(.62, CREAM); gr.addColorStop(1, 'rgba(251,234,213,0)'); g.fillStyle = gr; g.beginPath(); const X = u => s ? w * (1 - u) : w * u;
      g.moveTo(X(0), 0); g.lineTo(X(.26), 0); g.bezierCurveTo(X(.27), Y(.8), X(.2), Y(.66), X(.12), Y(.5)); g.lineTo(X(.09), Y(.12)); g.lineTo(X(0), Y(.08)); g.fill(); }
  });
  const legTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = ORANGE; g.fillRect(0, 0, w, h); const Y = v => (1 - v) * h;
    for (const v of [.42, .56]) { g.fillStyle = DARK + '.5)'; g.beginPath(); g.ellipse(w * .5, Y(v), w * .3, h * .017, 0, 0, 7); g.fill(); }
    const gr = g.createLinearGradient(0, Y(.76), 0, Y(.84)); gr.addColorStop(0, 'rgba(251,234,213,0)'); gr.addColorStop(1, CREAM); g.fillStyle = gr; g.fillRect(0, 0, w, Y(.76)); });
  const tailTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = ORANGE; g.fillRect(0, 0, w, h); const Y = v => (1 - v) * h; for (const v of [.2, .34, .48, .62]) { g.fillStyle = DARK + '.6)'; g.fillRect(0, Y(v) - h * .018, w, h * .036); }
    const gr = g.createLinearGradient(0, Y(.76), 0, Y(.82)); gr.addColorStop(0, 'rgba(251,234,213,0)'); gr.addColorStop(1, CREAM); g.fillStyle = gr; g.fillRect(0, 0, w, Y(.76)); });

  const NT = 10, SEG = .072;                                                     // tail nodes, segment length
  const LEGS = [{ s: 1, f: 0, off: 0 }, { s: 1, f: 1, off: .22 }, { s: -1, f: 0, off: .5 }, { s: -1, f: 1, off: .72 }];   // hind left, front left, hind right, front right (video 3, 22:54)

  function make() {
    const g = new T.Group(), M = R3.M, cream = fur({ color: CREAM }), plain = fur();
    const body = tube(44, 36, fur({ map: bodyTex, rep: [6, 5] })), tail = tube(30, 14, fur({ map: tailTex, rep: [2, 6] })); g.add(body, tail);
    const legsFront = () => false; const legs = LEGS.map(() => { const m = tube(26, 18, fur({ map: legTex, rep: [2, 3] })); g.add(m); const paw = new T.Group();
      const pad = new T.Mesh(new T.SphereGeometry(.07, 24, 18), cream); pad.scale.set(1.02, .66, 1.28); pad.castShadow = true; paw.add(pad);
      for (const x of [-.034, 0, .034]) { const q = new T.Mesh(new T.SphereGeometry(.029, 14, 10), cream); q.position.set(x, -.008, .072 - Math.abs(x) * .25); q.scale.set(.9, .85, 1); q.castShadow = true; paw.add(q); }
      g.add(paw); const hn = new T.Mesh(new T.SphereGeometry(.13, 32, 24), plain); hn.castShadow = hn.receiveShadow = true; if (!legsFront(m)) g.add(hn); return { m, paw, hn }; });
    // ---------- the head: the same Matata face, with the floating bits seated on the skull and real eyelids ----------
    const old = R3.makeCat(), u = old.userData, head = u.head; head.scale.setScalar(1); const hg = new T.Group(); hg.add(head); head.position.set(0, 0, 0); g.add(hg);
    const furH = fur({ rep: [7, 5] });
    head.traverse(o => { if (o.isMesh && (o.material === M.furHead || o.material === M.furPlain)) o.material = furH; if (o.isMesh && o.material === M.cream) o.material = cream; });
    const onSkull = (x, y, up = 0) => { const a = .339, b = .285, c = .285, k = Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2); return c * Math.sqrt(k) + up; };
    head.children.filter(o => o.isMesh && o.material.color && o.material.color.getHexString() === '9c3e0c').forEach(o => { o.position.z = onSkull(o.position.x, o.position.y, -.004); o.scale.set(.85, 2.3, .4); o.rotation.x = -.78; o.material.color.copy(lin('#A8480C')); });
    u.brows.forEach((b, i) => { b.scale.set(.8, 1, .55); b.material = new T.MeshStandardMaterial({ color: lin('#A8480C'), roughness: .9 }); });
    const lids = u.eyes.map(E => { const L = new T.Group(); L.scale.set(1.07, 1.19, .66); E.g.add(L);
      const mk = () => { const m = new T.Mesh(new T.SphereGeometry(.088, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), furH.clone()); m.material.side = T.DoubleSide; m.material.bumpMap = null; const p = new T.Group(); p.add(m); L.add(p); return p; };
      return { up: mk(), lo: mk() }; });
    // bandana
    const neck = new T.Group(); g.add(neck); const GREEN = new T.MeshPhysicalMaterial({ color: lin('#0B8A48'), roughness: .75, sheen: .3, sheenColor: new T.Color('#7FE0A8'), envMapIntensity: .6 }); const col = new T.Mesh(new T.TorusGeometry(.165, .036, 14, 44), GREEN); col.castShadow = true; neck.add(col);
    const ker = new T.Group(); neck.add(ker); const sh = new T.Shape(); sh.moveTo(-.15, 0); sh.quadraticCurveTo(0, .03, .15, 0); sh.quadraticCurveTo(.07, -.13, 0, -.19); sh.quadraticCurveTo(-.07, -.13, -.15, 0);
    const kg = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3, curveSegments: 16 }), kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) kp.setZ(i, kp.getZ(i) - 3.2 * kp.getX(i) ** 2); kg.computeVertexNormals();
    const km = new T.Mesh(kg, GREEN); km.castShadow = true; ker.add(km);
    const hs = new T.Shape(); hs.moveTo(0, -.042); hs.bezierCurveTo(-.07, 0, -.045, .055, 0, .026); hs.bezierCurveTo(.045, .055, .07, 0, 0, -.042);
    const ht = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: .006, bevelEnabled: false }), M.paper); ht.position.set(0, -.075, .02); ker.add(ht);

    // ================= simulation =================
    const cache = {};
    function bake(dur, D) {
      const ch = (k, d) => typeof D[k] === 'function' ? D[k] : () => (D[k] ?? d);
      const S = D.S || 1, C = D.cycle || .62, duty = .6, J = (D.jumps || []).map(j => ({ prep: .32, h: .3, y: 0, ...j }));
      const yaw = ch('yaw', 0), sit = ch('sit', 0), crouch = ch('crouch', 0), headF = ch('head', [0, 0, 0]), look = ch('look', [0, 0]), lid = ch('lid', 0), lidLo = ch('lidLo', 0), wide = ch('wide', 0), brow = ch('brow', 0), mouthO = ch('mouthO', 0), grin = ch('grin', .3), ears = ch('ears', [0, 0]), tE = ch('tailE', .9), tC = ch('tailC', .16), tS = ch('tailSway', .25), rearF = ch('rear', 0), lean = ch('lean', [0, 0]), pawF = D.paw || {}, breathe = ch('breathe', 1);
      const path = D.path || [[0, D.x || 0, D.z || 0]];
      const trap = u => { const a = .22; return u < a ? u * u / (2 * a * (1 - a)) : u > 1 - a ? 1 - (1 - u) * (1 - u) / (2 * a * (1 - a)) : (u - a / 2) / (1 - a); };   // eased ends, constant middle
      // ground position: path keys, with jumps spliced in (constant horizontal speed in the air: video 1, 13:25)
      const gpos = t => { let base = null; for (const j of J) if (t >= j.t + j.d) base = j; const jn = J.find(j => t >= j.t && t < j.t + j.d);
        const pk = (t, from) => { const K = from ? [[from.t + from.d, ...from.to], ...path.filter(p => p[0] > from.t + from.d)] : path; if (t <= K[0][0]) return [K[0][1], K[0][2]];
          for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const e = trap(inv(K[i][0], K[i + 1][0], t)); return [lerp(K[i][1], K[i + 1][1], e), lerp(K[i][2], K[i + 1][2], e)]; } const k = K[K.length - 1]; return [k[1], k[2]]; };
        if (jn) { const i = J.indexOf(jn), a = pk(jn.t, J[i - 1]), e = (t - jn.t) / jn.d; return [lerp(a[0], jn.to[0], e), lerp(a[1], jn.to[1], e)]; } return pk(t, base); };
      const ground = t => { let y = D.y0 || 0; for (const j of J) if (t >= j.t + j.d) y = j.y; return y; };
      const rootY = t => { const i = J.findIndex(j => t >= j.t && t < j.t + j.d); if (i < 0) return ground(t); const j = J[i], y0 = ground(j.t - 1e-4), e = (t - j.t) / j.d; return lerp(y0, j.y, e) + 4 * j.h * e * (1 - e); };
      const toW = (t, x, y, z, yy) => { const [gx, gz] = gpos(t), a = yaw(t), c = Math.cos(a), s = Math.sin(a); return V3(gx + S * (x * c + z * s), (yy ?? rootY(t)) + S * y, gz + S * (-x * s + z * c)); };
      const rest = (L, t) => { const k = sit(t), w = D.splay ? D.splay(t) : 0; return toW(t, L.s * (L.f ? lerp(.085, .07, k) : lerp(.1, .165, k)) * (1 + .7 * w), 0, L.f ? lerp(.24, .075, k) + .1 * w : lerp(-.25, -.12, k) - .06 * w, ground(t)); };
      // ---------- foot planner: a foot on the floor is locked in the world until its next step ----------
      const plan = LEGS.map(L => { let cur = rest(L, 0); const ev = [], first = cur.clone();
        const jw = J.map(j => ({ j, a: j.t - (L.f ? .07 : 0), b: j.t + j.d + (L.f ? -.03 : .07) })); const all = [];
        for (let n = -1; n * C < dur + 1; n++) { const a = (n + L.off) * C, b = a + (1 - duty) * C; if (b <= 0) continue; all.push({ a: Math.max(0, a), b }); }
        for (const e of all) { if (jw.some(w => e.b > w.a - .02 && e.a < w.b + .02)) continue; let ts = e.b + duty * C / 2; for (const w of jw) if (e.b <= w.a) ts = Math.min(ts, w.j.t - .01); ev.push({ a: e.a, b: e.b, ts }); }
        for (const w of jw) ev.push({ a: w.a, b: w.b, ts: w.b + .05, jump: w.j }); ev.sort((p, q) => p.a - q.a);
        const out = []; for (const e of ev) { const to = rest(L, e.ts), d = to.distanceTo(cur); if (!e.jump && d < .035 * S) continue; out.push({ ...e, from: cur, to, d }); cur = to; } return { first, out }; });
      const footAt = (i, t) => { const P = plan[i], L = LEGS[i]; let e = null, p = P.first; for (const q of P.out) { if (t >= q.b) p = q.to; else if (t >= q.a) { e = q; break; } else break; }
        if (!e) return { p: p.clone(), air: 0, u: 0 }; const u = (t - e.a) / (e.b - e.a);
        if (e.jump) { const j = e.jump, ju = clamp((t - j.t) / j.d), hang = toW(t, L.s * .085, L.f ? lerp(.16, -.02, smooth(ju)) : lerp(-.06, .12, smooth(ju)), L.f ? lerp(.34, .3, ju) : lerp(-.42, -.16, smooth(ju))), w = smooth(clamp(u / .3)) * smooth(clamp((1 - u) / .3)); return { p: e.from.clone().lerp(e.to, smooth(u)).lerp(hang, w), air: 1, u, jump: 1 }; }
        const q = e.from.clone().lerp(e.to, smooth(u)); q.y = lerp(e.from.y, e.to.y, u) + (L.f ? .085 : .055) * S * Math.min(1, e.d / (.14 * S)) * Math.pow(Math.sin(Math.PI * u), .85); return { p: q, air: 1, u }; };
      const crouchAt = t => { let c = crouch(t); for (const j of J) { if (t > j.t - j.prep && t < j.t) { const q = (t - j.t + j.prep) / j.prep; c = Math.max(c, q < .8 ? smooth(q / .8) : 1); } const a = t - j.t - j.d; if (a >= 0 && a < .34) c = Math.max(c, .85 * (1 - smooth(a / .34))); } return c; };
      const pitchAt = t => { const j = J.find(j => t >= j.t - .05 && t < j.t + j.d + .05); if (!j) return 0; const e = clamp((t - j.t) / j.d); return .62 * Math.cos(Math.PI * e); };

      // springs (settle first with 1 s of pre-roll so frame 0 is already alive)
      const h = 1 / (FS * SUB), tgt = t => { const k = sit(t), c = crouchAt(t), r = rearF(t), pt = pitchAt(t), ju = pt !== 0;
        return { py: lerp(.425, .175, k) - c * lerp(.17, .05, k) - r * .03, pz: lerp(-.24, -.27, k) - c * .05, cy: lerp(.44, .455, k) - c * lerp(.15, .13, k) + r * .2, cz: lerp(.2, -.05, k) + c * .03 - r * .06, hy: lerp(.3, .345, k) - c * .05 + r * .04, hz: lerp(.21, .085, k) - r * .02, pt, ju }; };
      const T0 = tgt(0), sp = { py: spring(3.1, .62, 0, T0.py), pz: spring(3.4, .8, 0, T0.pz), cy: spring(3.8, .62, 0, T0.cy), cz: spring(3.8, .8, 0, T0.cz), hy: spring(3.4, .7, 0, T0.hy), hz: spring(3.4, .8, 0, T0.hz), pt: spring(5, .7, 0, 0), sx: spring(3, .6, 0, 0), dip: spring(4, .9, 0, 0), e0: spring(5, .35, 0, 0), e1: spring(5, .35, 0, 0), er: spring(4.2, .32, 0, 0), ep: spring(4.2, .32, 0, 0), kx: spring(3.3, .32, 0, 0), kz: spring(3.3, .32, 0, 0) };
      let tn = null; const tv = []; let prevHead = null, prevYaw = headF(0)[0], hv = V3();
      const rows = []; const nS = Math.ceil(dur * FS) + 2;
      for (let i = -FS; i < nS; i++) { let row;
        for (let k = 0; k < SUB; k++) { const tt = i / FS + k * h, t = Math.max(0, tt), G = tgt(t), q = {}; for (const a of ['py', 'pz', 'cy', 'cz', 'hy', 'hz', 'pt']) q[a] = sp[a](h, G[a]);
          // walking: rise on the pass, sway over the loaded side (video 3, 11:39 + 5:36)
          const [gx, gz] = gpos(t), [gx2, gz2] = gpos(t + .02), spd = clamp(Math.hypot(gx2 - gx, gz2 - gz) / .02 / S / .5) * (G.ju ? 0 : 1), ph = t / C * 2 * Math.PI; q.bob = .011 * spd * Math.cos(2 * ph + 1.1); q.sx = sp.sx(h, .016 * spd * Math.sin(ph) + lean(t)[0]);
          const [hY, hP, hR] = headF(t); const yv = (hY - prevYaw) / h; prevYaw = hY; const dip = sp.dip(h, clamp(Math.abs(yv) * .035, 0, .2));   // a head turn travels on an arc (video 1, 13:38)
          const cp = Math.cos(q.pt), sp_ = Math.sin(q.pt), rot = (y, z) => [.36 + (y - .36) * cp + z * sp_, z * cp - (y - .36) * sp_];
          const [py, pz] = rot(q.py + q.bob, q.pz), [cy, cz] = rot(q.cy - q.bob * .5, q.cz), [hy, hz] = rot(q.cy + q.hy - q.bob * .6, q.cz + q.hz);
          const pel = toW(t, q.sx, py, pz), che = toW(t, q.sx * .7 + lean(t)[1], cy, cz), hd = toW(t, q.sx * .3 + lean(t)[1] * 1.3, hy, hz);
          // head acceleration drives ears + bandana
          if (!prevHead) prevHead = hd.clone(); hv.copy(hd).sub(prevHead).divideScalar(h * S); prevHead.copy(hd); const a = yaw(t), fw = hv.x * Math.sin(a) + hv.z * Math.cos(a), sd = hv.x * Math.cos(a) - hv.z * Math.sin(a);
          const el = ears(t), ear0 = sp.e0(h, el[0]), ear1 = sp.e1(h, el[1]), eR = sp.er(h, clamp(-(yv * .05 + sd * .25), -.5, .5)), eP = sp.ep(h, clamp(-(hv.y * .22 + fw * .2), -.55, .55)), kx = sp.kx(h, clamp(-(yv * .02 + sd * .5), -.7, .7)), kz = sp.kz(h, clamp(-(fw * .45) + hv.y * -.3, -.6, .9));
          // tail: each node chases the end of the one before it, so the tip always arrives last (video 1, 9:57)
          const back = V3(-Math.sin(a), 0, -Math.cos(a)), sideV = V3(Math.cos(a), 0, -Math.sin(a)), base = pel.clone().addScaledVector(back, S * .15 * cp).add(V3(0, S * (.05 + .1 * sp_ * -1), 0)); const E = tE(t), Cu = tC(t), sw = tS(t), gy = ground(t);
          if (!tn) { tn = []; for (let n = 0; n < NT; n++) { tn.push(base.clone()); tv.push(V3()); } let p = base.clone(); for (let n = 1; n < NT; n++) { const an = E + Cu * n; p = p.clone().addScaledVector(back, S * SEG * Math.cos(an)).add(V3(0, S * SEG * Math.sin(an), 0)); tn[n].copy(p); } }
          tn[0].copy(base); for (let n = 1; n < NT; n++) { const an = E + Cu * n - q.pt * .5, sa = sw * Math.sin(tt * (D.tailHz || 2.2) * 2 - n * .42) * n / NT; const goal = tn[n - 1].clone().addScaledVector(back, S * SEG * Math.cos(an) * Math.cos(sa)).addScaledVector(sideV, S * SEG * Math.sin(sa)).add(V3(0, S * SEG * Math.sin(an), 0));
            const f = lerp(6, 2.6, n / NT), w = 2 * Math.PI * f, z = .5; tv[n].addScaledVector(goal.sub(tn[n]), w * w * h).multiplyScalar(Math.max(0, 1 - 2 * z * w * h)); tn[n].addScaledVector(tv[n], h);
            const dd = tn[n].clone().sub(tn[n - 1]), ln = dd.length() || 1; tn[n].copy(tn[n - 1]).addScaledVector(dd, S * SEG / ln); const fl = gy + .05 * S; if (tn[n].y < fl && !G.ju) { tn[n].y = fl; tv[n].y = Math.max(0, tv[n].y); } }
          if (k === 0 && i >= 0) { const [lx, ly] = look(t), br = 1 + .014 * breathe(t) * Math.sin(t * 2 * Math.PI / 2.6), bl = R3.blinkK(t + (D.seed || 0) * 1.7, D.seed || 1) * (D.blink === false ? 0 : 1);
            row = [pel.x, pel.y, pel.z, che.x, che.y, che.z, hd.x, hd.y, hd.z, a, hY, hP + dip, hR, ear0 + eR, ear1 - eR, eP, kx, kz, lx, ly, clamp(Math.max(lid(t), bl)), lidLo(t) * (1 - bl), wide(t), brow(t), mouthO(t), grin(t), br, q.pt, sit(t)];
            for (const n of tn) row.push(n.x, n.y, n.z);
            LEGS.forEach((L, li) => { const F = footAt(li, t); let p = F.p, pitch = 0; const rz = rest(L, t), beh = ((rz.x - p.x) * Math.sin(a) + (rz.z - p.z) * Math.cos(a)) / S;
              if (F.jump) pitch = L.f ? .5 * Math.sin(Math.PI * F.u) : 1.0 * Math.sin(Math.PI * Math.min(1, F.u * 1.4)); else if (F.air) pitch = (L.f ? 1.05 : .6) * Math.sin(Math.PI * Math.pow(F.u, .75)) * (1 - F.u * .55) * Math.min(1, spd + .3); else pitch = clamp((beh - .05) * 2.6, 0, .55) * (1 - sit(t));
              const ov = L.f && pawF[L.s > 0 ? 'L' : 'R']; if (ov) { const o = ov(t); if (o && o.k > 0) { const w = V3(...o.p); p = p.clone().lerp(w, o.k); p.y += .05 * S * Math.sin(Math.PI * o.k) * (o.arc ?? 1); pitch = lerp(pitch, o.pitch ?? 0, o.k); } }
              row.push(p.x, p.y, p.z, pitch, F.air ? 0 : 1); }); } }
        if (row) rows.push(row); }
      return { rows, S };
    }

    // ================= pose from a baked row =================
    const L0 = Math.hypot(.44, .02);
    function apply(r, S) {
      let o = 0; const v = () => V3(r[o++], r[o++], r[o++]); const pel = v(), che = v(), hd = v(); const [yw, hY, hP, hR, e0, e1, eP, kx, kz, lx, ly, ld, llo, wd, brw, mO, gr, br, pt, st] = r.slice(9, 29); o = 29;
      const side = V3(Math.cos(yw), 0, -Math.sin(yw)), fwd = V3(Math.sin(yw), 0, Math.cos(yw)), up = V3(0, 1, 0);
      const ax = che.clone().sub(pel), len = ax.length() / S; ax.normalize(); const nrm = V3().crossVectors(ax, side).normalize(), nk = hd.clone().sub(che);
      const vol = Math.pow(L0 / Math.max(.2, len), .5) * lerp(1, .97, st);                  // longer spine = thinner body, volume kept (video 1, 1:06)
      const ctrl = [pel.clone().addScaledVector(ax, -.17 * S).addScaledVector(nrm, -.03 * S * st), pel, pel.clone().lerp(che, .5).addScaledVector(nrm, S * lerp(.012, .045, st)), che, che.clone().addScaledVector(nk, .36).addScaledVector(ax, S * lerp(.1, .02, st))];
      const K = [[0, .19], [.25, .2], [.5, .188], [.75, .19], [1, .13]]; body.sweep(ctrl, q => { const R = prof(q, K) * cap(q, 5) * vol * S * br; return [R, R * 1.02]; }, side);
      // tail
      const tp = []; for (let i = 0; i < NT; i++) tp.push(v()); tail.sweep(tp, q => { const R = lerp(.05, .043, q) * Math.sqrt(Math.max(0, 1 - Math.pow(q, 14))) * S; return [R, R]; }, side);
      // legs
      LEGS.forEach((L, i) => { const p = v(), pitch = r[o++], down = r[o++], m = legs[i]; const load = down ? .008 : -.004;
        const cp = Math.cos(pitch), sn = Math.sin(pitch); m.paw.position.copy(p).add(V3(0, .046 * S, 0)).addScaledVector(up, sn * .035 * S); m.paw.scale.setScalar(S * 1.02); m.paw.rotation.set(0, 0, 0); m.paw.quaternion.setFromAxisAngle(up, yw).multiply(new T.Quaternion().setFromAxisAngle(V3(1, 0, 0), pitch));
        const foot = m.paw.position.clone();
        m.hn.visible = !L.f; if (L.f) { const A = che.clone().addScaledVector(side, L.s * .105 * S).addScaledVector(nrm, lerp(-.02, -.07, st) * S).addScaledVector(up, load * S), W_ = foot.clone().addScaledVector(up, .06 * cp * S).addScaledVector(fwd, -.05 * sn * S);
          const k = ik(A, W_, .185 * S, .2 * S, fwd.clone().multiplyScalar(-1).addScaledVector(up, -.1)); m.m.sweep([A.clone().addScaledVector(up, .05 * S), A, k, W_, foot], q => { const R = prof(q, [[0, .075], [.25, .088], [.55, .064], [.8, .055], [1, .058]]) * cap(q, 10) * S; return [R, R * 1.06]; }, side); }
        else { const A = pel.clone().addScaledVector(side, L.s * lerp(.1, .125, st) * S).addScaledVector(up, (load - .005) * S).addScaledVector(fwd, .01 * S), hk = lerp(.1, .035, st), hb = lerp(.055, .13, st), H = foot.clone().addScaledVector(up, (hk * cp + .05 * sn) * S).addScaledVector(fwd, -(hb + .07 * sn) * S);
          const k = ik(A, H, .19 * S, .19 * S, fwd.clone().addScaledVector(up, .45 * st).addScaledVector(side, L.s * .35 * st)); m.m.sweep([A.clone().addScaledVector(fwd, -.05 * S).addScaledVector(up, .04 * S), A.clone().lerp(k, .4), k, H, foot], q => { const R = prof(q, [[0, .08], [.3, lerp(.09, .08, st)], [.55, lerp(.07, .066, st)], [.8, .053], [1, .058]]) * cap(q, 10) * S; return [R, R * 1.05]; }, side);
          const th = k.clone().sub(A), tl = th.length(); m.hn.position.copy(A).addScaledVector(th, .42); m.hn.quaternion.setFromUnitVectors(V3(0, 1, 0), th.normalize()); m.hn.scale.set(.78 * S, clamp(tl / S * 4.4 * .5 + .45, .7, 1.25) * S, lerp(.86, 1.12, st) * S); } });
      // head
      hg.position.copy(hd); hg.scale.setScalar(S * .98); hg.quaternion.setFromAxisAngle(up, yw); head.rotation.set(hP - pt * .25, hY, hR, 'YXZ');
      u.ears[0].rotation.set(eP * .7, 0, .32 + e0); u.ears[1].rotation.set(eP * .7, 0, -.32 - e1);
      u.eyes.forEach((E, i) => { const w = 1 + .1 * wd; E.g.scale.set(w, w, 1); const px = lx * .03, py = ly * .028; E.pu.position.set(px, py, .03 - (px * px + py * py) * 4); const ps = 1 - .18 * wd; E.pu.scale.set(.9 * ps, 1.18 * ps, .45);
        const d = Math.PI / 180; lids[i].up.rotation.x = (-84 + 152 * ld) * d; lids[i].lo.rotation.x = Math.PI + (84 - 92 * Math.max(llo, ld * .35)) * d; });
      u.brows.forEach((b, i) => { const s = i ? 1 : -1, y = .175 + brw * .022, x = s * .125; b.position.set(x, y, onSkull(x, y, .002)); b.rotation.set(-.5, 0, Math.PI / 2 + s * -brw * .32); });
      const kO = clamp(mO); u.mO.visible = kO > .03; u.mO.scale.set(.5 + .8 * kO, .4 + 1.3 * kO, .5); u.mW.visible = kO < .4; u.mW.scale.set(1 + .35 * gr, .8 + .6 * gr, 1);
      // bandana on the neck
      const nn = nk.clone().normalize(), np = che.clone().addScaledVector(nk, lerp(.4, .36, st)).addScaledVector(fwd, .012 * S); neck.position.copy(np); neck.scale.setScalar(S);
      const zq = new T.Quaternion().setFromUnitVectors(V3(0, 0, 1), nn); col.quaternion.copy(zq); ker.quaternion.setFromAxisAngle(up, yw); ker.position.copy(fwd).multiplyScalar(.158).add(V3(0, -.045, 0)); km.rotation.set(0, 0, 0); ker.rotateX(lerp(.3, -.08, st) - kz * .5); ker.rotateZ(kx * .5);
    }
    function ik(A, C, l1, l2, pole) { const d = C.clone().sub(A), L = Math.min(d.length(), (l1 + l2) * .995); const n = d.clone().normalize(), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), hh = Math.sqrt(Math.max(1e-6, l1 * l1 - a * a)), p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), s = d.length() / L; return A.clone().addScaledVector(n, a * s).addScaledVector(p, hh); }

    return { g, bake, play(key, dur, lt, D) { const B = cache[key] ||= bake(dur, D), x = clamp(lt * FS, 0, B.rows.length - 1.001), i = Math.floor(x), f = x - i, a = B.rows[i], b = B.rows[i + 1]; apply(a.map((v, k) => lerp(v, b[k], f)), B.S); return a; }, headPos: () => hg.position.clone(), debug: k => cache[k] };
  }

  // ---------- the product: a real gusseted kibble bag. front / side = rectified crops of the store's own catalog photo ----------
  function makeBag(front, side) {
    const g = new T.Group(), Wd = .5, Hh = 1, tx = im => { const t = new T.Texture(im); t.encoding = T.sRGBEncoding; t.anisotropy = 16; t.needsUpdate = true; return t; };
    const mat = im => new T.MeshPhysicalMaterial({ map: tx(im), roughness: .42, clearcoat: .22, clearcoatRoughness: .35, envMapIntensity: .55, side: T.DoubleSide });
    const W_ = v => lerp(.5, .485, smooth(inv(.8, .93, v))) * lerp(.97, 1, smooth(inv(0, .06, v))), D_ = v => v > .93 ? .008 : lerp(.21, .008, Math.pow(inv(.55, .93, v), 1.5)) * lerp(.94, 1, smooth(inv(0, .05, v)));
    const crease = (x, v) => (.0035 * Math.sin(x * 21 + v * 9) * Math.sin(v * 17 + x * 6) + .004 * Math.sin(x * 9 - v * 23)) * smooth(inv(0, .1, v)) * (1 - smooth(inv(.86, .93, v)));
    const zF = (x, v) => { const e = Math.abs(x) * 2, d = D_(v) / 2; return d * (1 - .16 * Math.pow(e, 8)) + .05 * (1 - Math.pow(e, 2.4)) * Math.pow(Math.sin(Math.PI * Math.min(1, v / .93)), .7) * (v < .93 ? 1 : 0) + crease(x, v); };
    const grid = (nx, ny, fn, m) => { const ge = new T.PlaneGeometry(1, 1, nx, ny), p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const q = fn(p.getX(i), p.getY(i) + .5); p.setXYZ(i, q[0], q[1] * Hh, q[2]); } ge.computeVertexNormals(); const o = new T.Mesh(ge, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const mf = mat(front), ms = mat(side);
    grid(48, 90, (x, v) => [x * W_(v), v, zF(x, v)], mf); grid(24, 60, (x, v) => [-x * W_(v), v, -zF(x, v)], new T.MeshPhysicalMaterial({ color: lin('#DDE0DF'), roughness: .45, side: T.DoubleSide }));
    for (const s of [-1, 1]) grid(12, 60, (x, v) => { const z = -s * x * 2, d = zF(.5, v), gus = lerp(.012, .05, smooth(inv(.3, .9, v))) * (v < .93 ? 1 : 0); return [s * (W_(v) / 2 - gus * (1 - Math.abs(z))), v, z * d]; }, ms);
    g.userData = { mf, ms }; return g;
  }
  // a delivery carton with the store's emblem
  function makeBox(emblem, w = .8, h = .5, d = .62) {
    const face = (em) => canvasTex(512, 384, (g, W, H) => { g.fillStyle = '#C99A63'; g.fillRect(0, 0, W, H); const R = rng(8); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(90,55,20,${R() * .07})`; g.fillRect(R() * W, R() * H, 20 + R() * 60, 1.5); } g.fillStyle = 'rgba(240,222,190,.55)'; g.fillRect(W * .42, 0, W * .16, em ? H * .2 : H); if (em && emblem) { const eh = H * .56, ew = eh * emblem.width / emblem.height; g.drawImage(emblem, (W - ew) / 2, H * .28, ew, eh); } });
    const m = t => new T.MeshStandardMaterial({ map: t, roughness: .85, envMapIntensity: .6 }), s = m(face(false)), f = m(face(true)), b = new T.Mesh(R3.roundBox(w, h, d, .012, 6), [s, s, s, s, f, s]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; const g = new T.Group(); g.add(b); return g;
  }
  // a wooden plank floor + a round rug, for a room instead of an empty studio
  function room() {
    const t = canvasTex(1024, 1024, (g, W, H) => { const R = rng(41); for (let y = 0; y < 8; y++) { let x = -R() * 300; while (x < W) { const l = 380 + R() * 300, k = R(); g.fillStyle = `rgb(${176 + k * 22 | 0},${126 + k * 18 | 0},${82 + k * 14 | 0})`; g.fillRect(x, y * 128, l, 128); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(100,60,28,${.05 + R() * .08})`; g.lineWidth = 1 + R() * 1.5; const yy = y * 128 + R() * 128; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + l * .3, yy + R() * 10 - 5, x + l * .6, yy + R() * 10 - 5, x + l, yy); g.stroke(); } g.fillStyle = 'rgba(70,38,14,.5)'; g.fillRect(x + l - 2, y * 128, 3, 128); x += l; } g.fillStyle = 'rgba(70,38,14,.5)'; g.fillRect(0, y * 128, W, 3); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 7); t.anisotropy = 16; R3.M.floor.map = t; R3.M.floor.roughness = .6; R3.M.floor.envMapIntensity = .4; R3.M.floor.needsUpdate = true; R3.M.wall.envMapIntensity = .35;
    const rt = canvasTex(512, 512, (g, W) => { const c = W / 2; for (const [r, col] of [[1, '#CDB592'], [.94, '#2C6B49'], [.88, '#D9C6A6'], [.6, '#C9B18D'], [.57, '#D9C6A6']]) { g.fillStyle = col; g.beginPath(); g.arc(c, c, c * r, 0, 7); g.fill(); } const R = rng(6); for (let i = 0; i < 9000; i++) { g.fillStyle = R() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(60,40,20,.07)'; g.fillRect(R() * W, R() * W, 2, 2); } });
    const rug = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, .018, 72), [new T.MeshStandardMaterial({ color: lin('#CDB592') }), new T.MeshStandardMaterial({ map: rt, roughness: .95, envMapIntensity: .3 }), new T.MeshStandardMaterial({ color: lin('#CDB592') })]); rug.position.set(0, .001, .3); rug.receiveShadow = true; return rug;
  }
  return { lin, linearize, make, makeBag, makeBox, room, dart, spring, trap: null };
})();

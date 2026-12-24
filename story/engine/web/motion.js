// ============================================================
//  MO — motion toolkit + Matata's full-body rig (24.12.2026). Rules and sources: references/animation-masterclass.md
//  Everything is a pure function of time, so stills, parallel rendering and sub-frames always agree.
// ============================================================
const MO = (() => {
  const T = R3.T, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), F = 1 / 30;
  const io = u => { u = clamp(u); return u * u * (3 - 2 * u); };

  // ---------- second-order spring (f = speed Hz, z = damping <1 overshoots, r <0 anticipates, >0 snappy). fn(t) = the target curve ----------
  function spring(fn, lt, o = {}) {
    const f = o.f ?? 3, z = o.z ?? .45, r = o.r ?? 0, dt = 1 / 120, t0 = o.t0 ?? -.5;
    const k1 = z / (Math.PI * f), k2 = 1 / ((TAU * f) ** 2), k3 = r * z / (TAU * f), k2s = Math.max(k2, dt * dt / 2 + dt * k1 / 2, dt * k1);
    let xp = fn(t0), y = xp, v = 0; const n = Math.max(0, Math.round((lt - t0) / dt));
    for (let i = 1; i <= n; i++) { const x = fn(t0 + i * dt), xd = (x - xp) / dt; xp = x; y += dt * v; v += dt * (x + k3 * xd - y - k1 * v) / k2s; }
    return y;
  }
  // blink 2 frames down, 1 hold, 3 up (down is faster than up)
  const blinkAt = (t, a) => { const d = (t - a) / F; return d <= 0 || d >= 6 ? 0 : d < 2 ? io(d / 2) : d < 3 ? 1 : 1 - io((d - 3) / 3); };
  const blinks = (t, times) => times.reduce((m, a) => Math.max(m, blinkAt(t, a)), 0);
  // eye darts: hold, then jump within 2 frames. keys [[t,[x,y]],...]
  function dart(t, keys) { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const u = io((t - keys[i][0]) / (2 * F)); v = [lerp(v[0], keys[i][1][0], u), lerp(v[1], keys[i][1][1], u)]; } return v; }
  // a foot that steps: list [[t, toPos, dur, lift]]; between steps it is nailed to the floor
  function steps(t, from, list) { let p = from.slice(), pitch = 0; for (const [a, to, d = .24, h = .08] of list) { const u = clamp((t - a) / d); if (u <= 0) break; const e = io(u), b = p; p = [lerp(b[0], to[0], e), lerp(b[1], to[1], e) + h * Math.sin(Math.PI * u), lerp(b[2], to[2], e)]; pitch = Math.sin(Math.PI * u); } p.pitch = pitch; return p; }

  // ---------- fur: base surface + shells (value-noise strands, rooted in rest space so they never swim) ----------
  const NS = 14, LEN = .03, shells = [];
  const base = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  for (let i = 1; i <= NS; i++) {
    const h = i / NS, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
    m.onBeforeCompile = s => { s.uniforms.uH = { value: h };
      s.vertexShader = 'attribute vec3 fpos; attribute float flen; varying vec3 vF; varying float vL; uniform float uH;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vF = fpos; vL = flen; transformed += objectNormal * (${LEN} * uH * flen); transformed.y -= ${LEN} * .4 * uH * uH * flen;`);
      s.fragmentShader = `varying vec3 vF; varying float vL; uniform float uH;
        float hh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
          return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
        ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vL < .04) discard; float nn = vn(vF * vec3(210., 170., 210.)); nn = mix(nn, vn(vF * 60.), .25); if (nn < .22 + uH * .42) discard;
        diffuseColor.rgb *= mix(.7, 1.1, uH);`); };
    m.customProgramCacheKey = () => 'furshell3'; shells.push(m);
  }
  const ORANGE = new T.Color('#EC8234').convertSRGBToLinear(), DARK = new T.Color('#B9531A').convertSRGBToLinear(), CREAM = new T.Color('#F8E8D2').convertSRGBToLinear();
  const mix3 = (a, b, k) => a.clone().lerp(b, clamp(k));
  const ss = (a, b, x) => io((x - a) / (b - a));
  function furry(mesh, colorFn, lenFn) {        // colorFn / lenFn get the rest position (scaled) of each vertex
    const g = mesh.geometry, p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), fp = new Float32Array(n * 3), fl = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = p.getX(i) * mesh.scale.x, y = p.getY(i) * mesh.scale.y, z = p.getZ(i) * mesh.scale.z, k = colorFn(x, y, z); c.set([k.r, k.g, k.b], i * 3); fp.set([x, y, z], i * 3); fl[i] = lenFn ? lenFn(x, y, z) : 1; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('fpos', new T.BufferAttribute(fp, 3)); g.setAttribute('flen', new T.BufferAttribute(fl, 1)); dress(mesh);
  }
  function dress(mesh) { mesh.material = base; for (const m of shells) { const s = new T.Mesh(mesh.geometry, m); s.frustumCulled = false; s.receiveShadow = true; mesh.add(s); } }

  // ---------- a living tube: smooth skin swept along joints every frame (body, legs, tail) ----------
  function tube(nr, ns, restLen, restR, colorFn, len = 1) {
    const CAP = 5, R = nr + 1 + 2 * CAP, g = new T.BufferGeometry(), n = R * (ns + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), fp = new Float32Array(n * 3), fl = new Float32Array(n).fill(len), idx = [];
    for (let i = 0; i < R; i++) for (let j = 0; j <= ns; j++) { const k = i * (ns + 1) + j, u = i / (R - 1), a = j / ns * TAU, c = colorFn(u, a);
      col.set([c.r, c.g, c.b], k * 3); fp.set([Math.sin(a) * restR, u * restLen, Math.cos(a) * restR], k * 3);
      if (i < R - 1 && j < ns) idx.push(k, k + ns + 1, k + 1, k + 1, k + ns + 1, k + ns + 2); }
    g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('fpos', new T.BufferAttribute(fp, 3)); g.setAttribute('flen', new T.BufferAttribute(fl, 1));
    const m = new T.Mesh(g, base); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; dress(m);
    m.userData.update = (pts, rad) => {         // rad: [[rx, ry], ...] one per point
      const cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), L = pts.length - 1;
      const rr = u => { const s = u * L, i = Math.min(L - 1, Math.floor(s)), e = io(s - i); return [lerp(rad[i][0], rad[i + 1][0], e), lerp(rad[i][1], rad[i + 1][1], e)]; };
      for (let i = 0; i < R; i++) {
        let u, k = 1, off = 0; if (i < CAP) { u = 0; const q = i / CAP * Math.PI / 2; k = Math.sin(q); off = -Math.cos(q); } else if (i >= R - CAP) { u = 1; const q = (R - 1 - i) / CAP * Math.PI / 2; k = Math.sin(q); off = Math.cos(q); } else u = (i - CAP) / nr;
        const c = cv.getPoint(u), t = cv.getTangent(u), sd = V3(1, 0, 0).addScaledVector(t, -t.x).normalize(), up = V3().crossVectors(t, sd), [rx, ry] = rr(u); c.addScaledVector(t, off * Math.min(rx, ry) * .9);
        for (let j = 0; j <= ns; j++) { const a = j / ns * TAU, q = (i * (ns + 1) + j) * 3, s = Math.sin(a) * rx * k, w = Math.cos(a) * ry * k; pos[q] = c.x + sd.x * s + up.x * w; pos[q + 1] = c.y + sd.y * s + up.y * w; pos[q + 2] = c.z + sd.z * s + up.z * w; }
      }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal;
      for (let i = 0; i < R; i++) { const a = i * (ns + 1), b = a + ns, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
      N.needsUpdate = true;
    };
    return m;
  }
  // two-bone IK in the leg's plane. bend +1 = joint forward (knee), -1 = joint back (elbow)
  function ik(a, c, l1, l2, bend) { const d = c.clone().sub(a); let D = d.length(); const mx = (l1 + l2) * .995; if (D > mx) { d.multiplyScalar(mx / D); c = a.clone().add(d); D = mx; } const n = d.clone().normalize(), pr = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - pr * pr)); return [a.clone().addScaledVector(n, pr).addScaledVector(V3().crossVectors(n, V3(1, 0, 0)).normalize(), h * bend), c]; }

  // ---------- Matata, full body: same face, bandana and heart, on a spine with four real legs ----------
  function makeMatata() {
    const root = new T.Group(), old = R3.makeCat().userData, head = old.head; root.add(head); head.position.set(0, 0, 0);
    const band = (u, a) => { const s = .5 + .5 * Math.sin(u * 46 + Math.sin(a) * .8), top = ss(-.25, .5, Math.cos(a)); return ss(.62, .95, s) * top; };
    const body = tube(40, 36, 1, .17, (u, a) => mix3(mix3(ORANGE, DARK, band(u, a) * .85), CREAM, ss(-.45, -.8, Math.cos(a)) + ss(.72, .86, u) * ss(-.05, -.5, Math.cos(a)))); root.add(body);
    const legC = hind => (u, a) => mix3(mix3(ORANGE, DARK, hind ? ss(.7, .95, Math.sin(u * 34)) * .6 * (1 - ss(.6, .75, u)) : 0), CREAM, ss(.8, .9, u));
    const legs = {}, paws = {}; for (const k of ['RL', 'RR', 'FL', 'FR']) { legs[k] = tube(20, 20, .45, .06, legC(k[0] === 'R'), .6); root.add(legs[k]);
      const p = new T.Group(), pad = R3.at(R3.sph(.072, R3.M.cream, 24), 0, 0, .02, 1.05, .68, 1.25); p.add(pad); for (const s of [-1, 0, 1]) p.add(R3.at(R3.sph(.03, R3.M.cream, 16), s * .036, -.008, .088 - Math.abs(s) * .012, 1, .9, 1.1)); root.add(p); paws[k] = p; }
    const tail = tube(40, 16, .9, .05, (u, a) => mix3(mix3(ORANGE, DARK, ss(.5, .9, Math.sin(u * 40)) * .8), CREAM, ss(.86, .94, u)), .9); root.add(tail);
    // head: finer mesh, painted stripes, short fur round the eyes, no floating brows
    old.brows.forEach(b => b.visible = false); const kids = head.children.slice(); let first = true;
    kids.forEach(m => { if (!m.isMesh) return; const mt = m.material;
      if (mt === R3.M.furHead) { m.geometry = new T.SphereGeometry(.3, 110, 84); furry(m, (x, y, z) => { const st = Math.max(ss(.03, .012, Math.abs(x)), ss(.03, .012, Math.abs(Math.abs(x) - .085 - y * .1))) * ss(.13, .2, y) * ss(-.22, -.1, z); const ck = ss(.6, .95, Math.sin(y * 70 + 1)) * ss(.24, .3, Math.abs(x)) * ss(.05, -.05, z - .1); return mix3(ORANGE, DARK, Math.max(st, ck * .8)); }, (x, y, z) => { const e = Math.min(Math.hypot((Math.abs(x) - .125) / 1.0, (y - .035) / 1.1), Math.hypot(x, y + .06) * 1.3); return z > 0 ? lerp(.12, 1, ss(.09, .19, e)) : 1; }); }
      else if (mt === R3.M.furPlain && m.geometry.type === 'SphereGeometry') { m.geometry = new T.SphereGeometry(.13, 48, 36); furry(m, (x, y) => mix3(ORANGE, CREAM, ss(.0, -.09, y) * .7)); }
      else if (mt === R3.M.cream) { m.geometry = new T.SphereGeometry(.12, 48, 36); furry(m, () => CREAM, () => .3); }
      else if (mt.color && mt.color.getHexString() === '9c3e0c') m.visible = false; });
    old.ears.forEach(e => { const o = e.children[0]; o.geometry = new T.ConeGeometry(.12, .23, 32, 10); furry(o, (x, y) => mix3(ORANGE, DARK, ss(.03, .1, y) * .7), () => .55); });
    // real eyelids: fur-coloured half shells that rotate over the eyeball
    const lidM = new T.MeshStandardMaterial({ color: '#CF6420', roughness: .95 }), lids = old.eyes.map(E => { E.g.children.forEach(c => c.castShadow = false); const w = new T.Group(); w.scale.set(1, 1.12, .62); E.g.add(w); const mk = (a, b) => { const l = new T.Mesh(new T.SphereGeometry(.096, 32, 16, 0, TAU, a, b), lidM); w.add(l); return l; }; return { up: mk(0, Math.PI / 2), lo: mk(Math.PI / 2, Math.PI / 2) }; });
    // bandana with the logo heart, hung on the neck
    const neck = new T.Group(); root.add(neck); const ring = new T.Mesh(new T.TorusGeometry(.17, .048, 14, 48), R3.M.bandana); ring.rotation.x = Math.PI / 2; ring.castShadow = true; neck.add(ring);
    const tri = new T.Group(); neck.add(tri); tri.position.set(0, -.005, .2); tri.scale.setScalar(1.15); const sh = new T.Shape(); sh.moveTo(-.15, 0); sh.quadraticCurveTo(0, .03, .15, 0); sh.quadraticCurveTo(.06, -.12, 0, -.21); sh.quadraticCurveTo(-.06, -.12, -.15, 0);
    const cl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), R3.M.bandana); cl.castShadow = true; tri.add(cl);
    const hs = new T.Shape(); hs.moveTo(0, -.045); hs.bezierCurveTo(-.08, 0, -.05, .06, 0, .03); hs.bezierCurveTo(.05, .06, .08, 0, 0, -.045); const ht = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: .006, bevelEnabled: false }), R3.M.paper); ht.position.set(0, -.075, .02); tri.add(ht);
    root.userData = { ...old, body, legs, paws, tail, head, neck, tri, lids, HS: 1.12 }; return root;
  }
  const HOME = { RL: [-.105, -.24], RR: [.105, -.24], FL: [-.095, .2], FR: [.095, .2] };
  // pose: all in the cat's own space (z forward). hip/chest [x,y,z]; feet {RL,..:[x,y,z] + .pitch}; headOff added to chest; tail(i 0..1) -> [pitch, yaw]
  function pose(cat, o) {
    const u = cat.userData; cat.position.set(o.x || 0, o.y || 0, o.z || 0); cat.rotation.y = o.yaw || 0; cat.scale.setScalar(o.scale || 1);
    const H = V3(...o.hip), C = V3(...o.chest), ax = C.clone().sub(H).normalize(), upv = V3().crossVectors(ax, V3(1, 0, 0)).normalize(), br = 1 + .02 * Math.sin((o.t || 0) * TAU / 3) + (o.puff || 0) * .06;
    const hd = C.clone().add(V3(...(o.headOff || [0, .3, .17]))), mid = H.clone().lerp(C, .5).addScaledVector(upv, o.arch || 0), sq = o.sq || 0;
    const nk = C.clone().lerp(hd, .45);
    u.body.userData.update([H.clone().addScaledVector(ax, -.07), H, mid, C, nk, hd.clone().lerp(nk, .35)], [[.13, .13], [.172 + sq * .02, .168], [(.162 + sq * .03) * br, (.165 - sq * .01) * br], [.17 * br, .182 * br], [.135, .135], [.12, .12]]);
    for (const k of ['RL', 'RR', 'FL', 'FR']) { const s = k[1] === 'L' ? -1 : 1, hind = k[0] === 'R', f = o.feet[k], P = V3(f[0], f[1] + .05, f[2]), pt = f.pitch || 0;
      if (hind) { const j = H.clone().add(V3(s * .09, -.03, .0)), hock = P.clone().add(V3(0, lerp(.075, .1, pt), lerp(-.075, -.05, pt))), [kn, hk] = ik(j, hock, .19, .19, 1); if (hk.distanceTo(hock) > .001) P.add(hk.clone().sub(hock)); u.legs[k].userData.update([j, kn, hk, P], [[.105, .12], [.085, .09], [.048, .05], [.052, .05]]); }
      else { const j = C.clone().add(V3(s * .085, -.04, .02)), w = P.clone().add(V3(0, .05, -.015)), [el, wr] = ik(j, w, .175, .175, -1); if (wr.distanceTo(w) > .001) P.add(wr.clone().sub(w)); u.legs[k].userData.update([j, el, wr, P], [[.085, .095], [.062, .064], [.05, .052], [.054, .05]]); }
      u.paws[k].position.copy(P); u.paws[k].position.y -= .008; u.paws[k].rotation.set(f.rx ?? pt * .9, f.ry || 0, 0); }
    const [nod, yw, tl] = o.headRot || [0, 0, 0]; u.head.position.copy(hd); u.head.rotation.set(nod, yw, tl, 'YXZ'); const hs = o.headSq || 0; u.head.scale.set(u.HS * (1 + hs * .5), u.HS * (1 - hs), u.HS * (1 + hs * .5));
    u.neck.position.copy(C).lerp(hd, .3).add(V3(0, .0, .015)); u.neck.rotation.set(Math.atan2(hd.z - C.z, hd.y - C.y) * .7, yw * .3, 0); u.tri.rotation.set((o.cloth || 0) - u.neck.rotation.x * .8 - .08, 0, 0);
    const pts = [], p = H.clone().addScaledVector(ax, -.13).addScaledVector(upv, .06); for (let i = 0; i < 9; i++) { const k = i / 8, [pi, ya] = o.tail(k); pts.push(p.clone()); p.add(V3(Math.sin(ya) * Math.cos(pi), Math.sin(pi), -Math.cos(ya) * Math.cos(pi)).multiplyScalar(.092)); } u.tail.userData.update(pts, pts.map((_, i) => [lerp(.05, .038, i / 8), lerp(.05, .038, i / 8)]));
    // face
    const lk = o.look || [0, 0], lid = o.lid || [0, 0], dil = o.dil ?? 1;
    u.eyes.forEach((E, i) => { E.g.scale.set(1.02, 1.02, .8); E.g.position.z = .238; E.pu.position.x = lk[0] * .024; E.pu.position.y = lk[1] * .026; E.pu.scale.set(.85 * dil, 1.2 * Math.sqrt(dil), .45); const L = u.lids[i], c = clamp(Array.isArray(lid) ? lid[i] : lid) ; L.up.rotation.x = lerp(-1.15, .42, c) - lk[1] * .12 * (1 - c); E.g.children[2].visible = c < .55; E.g.children[3].visible = c < .55; L.up.rotation.z = (i ? 1 : -1) * (o.lidTilt || 0); L.lo.rotation.x = lerp(1.15, .32, clamp(c * .9 + (o.smileEye || 0) * .45)); });
    const mo = clamp(o.mouthO || 0), gr = o.grin || 0; u.mO.visible = mo > .03; u.mO.scale.set(.5 + .7 * mo, .3 + 1.1 * mo, .5); u.mW.visible = mo < .45; u.mW.position.z = .012; u.mW.scale.set(1 + .45 * gr, 1 + .55 * gr, 1);
    const er = o.ear || [0, 0], ep = o.earBack || 0; u.ears[0].rotation.set(-ep * .9, 0, .32 + er[0] + ep * .5); u.ears[1].rotation.set(-ep * .9, 0, -.32 - er[1] - ep * .5);
  }
  // walk driven by DISTANCE: planted paws stay nailed at any speed. order rear-left, front-left, rear-right, front-right
  function walk(d, o = {}) {
    const SL = o.stride || .6, du = .64, a = du * SL / 2, feet = {}, off = { RL: 0, FL: .25, RR: .5, FR: .75 };
    for (const k in off) { const u = d / SL - off[k], n = Math.floor(u), ph = u - n, at = m => (m + off[k]) * SL + a + HOME[k][1]; let z = at(n), y = 0, pt = 0; if (ph > du) { const s = (ph - du) / (1 - du); z = lerp(z, at(n + 1), io(s)); y = (o.lift || .085) * Math.sin(Math.PI * Math.pow(s, .8)); pt = Math.sin(Math.PI * Math.pow(s, .6)) * (1 - s * .4); } feet[k] = [HOME[k][0] * .85, y, z - d]; feet[k].pitch = pt; }
    const p = d / SL * TAU, A = o.bounce ?? .016;
    return { feet, hip: [.018 * Math.sin(p - .5), .43 - A * Math.cos(2 * p - 1), -.2], chest: [-.016 * Math.sin(p + .9), .44 - A * Math.cos(2 * p - 4.1), .2], bob: -A * .8 * Math.cos(2 * p - 5.2), sway: Math.sin(p - .8) };
  }
  const SIT = { hip: [0, .2, -.1], chest: [0, .47, .12], feet: { RL: [-.17, 0, .06], RR: [.17, 0, .06], FL: [-.07, 0, .2], FR: [.07, 0, .2] }, arch: .035 };
  const mixP = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
  // tail with drag: every joint repeats the base's motion a little later
  const tailDrag = (t, baseFn, o = {}) => k => { const [p, y] = baseFn(t - k * (o.lag ?? .28)); return [p * (1 - k * .3) + (o.curl ?? .9) * k * k, y * (.35 + k)]; };
  return { spring, blinkAt, blinks, dart, steps, io, makeMatata, pose, walk, HOME, SIT, mixP, tailDrag };
})();

/* Iron Years: anatomy figures.
   A posable 3D body drawn from data. Pose + muscles + equipment in, picture out.
   Everything is drawn here: no image files, no outside libraries, works offline.
   Runs in the browser (canvas) and in Node (tests and previews).
   The poses live in js/figure-data.js and the muscles of each exercise in js/muscles.js. How to add a figure: docs/FIGURES.md */
(function (root) {
'use strict';
const PI = Math.PI, D = PI / 180;

/* ---------- small vector helpers ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function rot(v, k, a) { // rotate v about unit axis k by a radians
  const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v);
  return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
}
const frot = (F, k, a) => ({ x: rot(F.x, k, a), y: rot(F.y, k, a), z: rot(F.z, k, a) });
const dirW = (F, p) => [F.x[0] * p[0] + F.y[0] * p[1] + F.z[0] * p[2], F.x[1] * p[0] + F.y[1] * p[1] + F.z[1] * p[2], F.x[2] * p[0] + F.y[2] * p[1] + F.z[2] * p[2]];
const toW = (F, o, p) => add(o, dirW(F, p));
const perp = (v, d) => sub(v, mul(d, dot(v, d))); // part of v at right angles to unit d
function anyPerp(d) { const a = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; return norm(perp(a, d)); }

/* ---------- body measurements, in metres (a neutral adult, 1.74 m tall) ---------- */
const DIM = { thigh: 0.43, shin: 0.43, ankle: 0.075, hipW: 0.095, shS: 0.47, shW: 0.205, upper: 0.30, fore: 0.26, palm: 0.07, neckS: 0.555, headUp: 0.12, stand: 0.93 };
const LEG = DIM.thigh + DIM.shin, ARM = DIM.upper + DIM.fore + DIM.palm;

/* ---------- muscle groups ---------- */
const GROUPS = ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'upperback', 'lats', 'lowerback', 'abs', 'obliques', 'glutes', 'hips', 'quads', 'hamstrings', 'calves', 'adductors'];
const GI = {}; GROUPS.forEach((g, i) => GI[g] = i);
const SKIN = 1, VISOR = 2, P_SOLID = 4, P_LINE = 5, P_GLASS = 6, P_BAND = 7, MUS0 = 16;
const gid = (g, s) => MUS0 + g * 8 + (s || 0);
const SEG = { TORSO: 1, HEAD: 2, NECK: 3, UARM: 4, FARM: 5, HAND: 6, THIGH: 7, SHIN: 8, FOOT: 9 };

/* Which muscle is at a point on the body surface.
   seg: body part. u: position along the part. th: angle around it in degrees
   (0 = front, +90 = outer side for limbs or the right side for the trunk, 180 = back). */
function mus(seg, u, th) {
  const a = th < 0 ? -th : th;
  switch (seg) {
    case 1: { // trunk, u in metres above the hip line
      const R = th >= 0 ? 1 : 0;
      if (u > 0.505) return a > 78 ? gid(5, R) : SKIN;
      const wtr = u < 0.27 ? 0 : u < 0.47 ? 54 * (u - 0.27) / 0.20 : 54 + 48 * Math.min(1, (u - 0.47) / 0.03);
      if (a > 180 - wtr) return gid(5, R);                                   // traps and upper back
      if (a < 106) {
        const k = Math.min(a, 82) / 82, low = 0.345 + 0.05 * k * k, up = 0.494 - 0.014 * k;
        if (a < 82 && u > low && u < up) return gid(0, R);                    // chest
        const wa = u >= 0.06 ? 27 : 27 * (u + 0.05) / 0.11;
        if (a < wa && u < 0.345 && u > -0.05) return gid(8, (u < 0.085 ? 0 : u < 0.16 ? 2 : u < 0.228 ? 4 : 6) + R); // abs
        if (u >= 0.085 && u < low) return gid(9, R);                          // obliques, front
        if (u < 0.085 && u > -0.035) return gid(11, R);                       // hip muscles
        return SKIN;
      }
      if (u < 0.098) return u > -0.09 ? gid(10, R) : SKIN;                    // glutes
      if (a > 157 && u < 0.30) return gid(7, R);                              // lower back
      const lb = 0.215 - 0.075 * Math.min(1, (a - 100) / 57);
      if (u >= lb && u < 0.452) return gid(6, R);                             // lats
      if (u < lb) return gid(9, 2 + R);                                       // obliques, back part
      return SKIN;
    }
    case 2: return (a < 64 && u > 0.0 && u < 0.36) ? VISOR : SKIN;            // head
    case 3: return a > 95 ? gid(5, th >= 0 ? 1 : 0) : SKIN;                   // neck
    case 4: { // upper arm
      let dl = th - 90; if (dl < -180) dl += 360; dl = dl < 0 ? -dl : dl;
      if (u < 0.03 || dl < 150) {
        const db = 0.47 - 0.21 * Math.pow(Math.min(dl, 150) / 110, 1.3);
        if (u < db) return gid(1, th > -60 && th < 35 ? 0 : (th >= 35 && th <= 135) ? 1 : 2); // shoulder
      }
      if (u > 0.95) return SKIN;
      return a < 90 ? gid(2, th >= 0 ? 0 : 1) : gid(3, th >= 0 ? 0 : 1);      // biceps, triceps
    }
    case 5: return (u > 0.04 && u < 0.80) ? gid(4, a < 90 ? 0 : 1) : SKIN;    // forearm
    case 7: { // thigh
      if (u < 0.17 && (th > 100 || th < -150)) return gid(10, 2);            // glute fold
      if (u < 0.07 && a < 100) return gid(11, 2);
      if (u > 0.93) return SKIN;
      if (th > -30 && th < 115) return gid(12, a < 30 ? 0 : 1);               // quads
      if (th <= -30 && th > -78 && u > 0.46) return gid(12, 2);               // inner quad above the knee
      if (th <= -30 && th > -125) return u < 0.82 ? gid(15, 0) : SKIN;        // inner thigh
      return gid(13, th > 0 ? 0 : 1);                                         // hamstrings
    }
    case 8: return (a > 96 && u > 0.03 && u < 0.62) ? gid(14, th > 0 ? 0 : 1) : SKIN; // calf
  }
  return SKIN;
}

/* ---------- pose: from a short description to joint positions ---------- */
const mz = v => v ? [v[0], v[1], -v[2]] : v;
function mirror(s) { // a right-side limb description, mirrored for the left
  if (!s) return s; const o = Object.assign({}, s);
  ['at', 'c', 'd', 's', 'p', 'e', 'ew', 'elbow', 'hd', 'hn', 'k', 'knee', 'fd'].forEach(k => { if (o[k]) o[k] = mz(o[k]); });
  return o;
}
function normalise(P) {
  P = Object.assign({}, P);
  if (P.line) { // a straight body from the feet: planks, push-ups, leaning rows
    const L = P.line, ang = (L.ang || 0) * D, up = L.face === 'up', w = L.w == null ? 0.09 : L.w, m = L.m || (up ? 'heel' : 'toe');
    const off = m === 'toe' ? [-0.0565, 0.1485] : m === 'heel' ? [0, 0.085] : [0, DIM.ankle];
    const dir = up ? -1 : 1, ax = L.at[0] + off[0] * dir, ay = L.at[1] + off[1], lat = Math.max(0, w - DIM.hipW), ll = Math.sqrt((LEG - 0.004) * (LEG - 0.004) - lat * lat);
    P.hip = [ax + dir * ll * Math.cos(ang), ay + ll * Math.sin(ang), 0];
    P.lean = dir * (90 - (L.ang || 0));
    const fd = m === 'flat' ? null : m === 'toe' ? [0.3 * dir, -1, 0] : [-0.3 * dir, 0.95, 0];
    if (!P.f && !P.fR && !P.fL) P.f = { at: [L.at[0], L.at[1], w], m: m, fd: fd };
    else { ['f', 'fR', 'fL'].forEach(k => { if (P[k] && P[k].m === undefined && P[k].at) P[k] = Object.assign({ m: m, fd: fd }, P[k]); }); }
  }
  if (P.hip && P.hip.length === 2) P.hip = [P.hip[0], P.hip[1], 0];
  if (!P.hip) P.hip = [0, DIM.stand, 0];
  if (P.sh) P.lean = Math.atan2(P.sh[0] - P.hip[0], P.sh[1] - P.hip[1]) / D;
  P.hR = P.hR || P.h || null; P.hL = P.hL || mirror(P.h) || null;
  P.fR = P.fR || P.f || null; P.fL = P.fL || mirror(P.f) || null;
  return P;
}

function ik(a, t, l1, l2, pole) {
  let d = sub(t, a), L = len(d), err = 0; const mx = l1 + l2 - 1e-4, mn = Math.abs(l1 - l2) + 1e-3;
  if (L > mx) { err = L - mx; L = mx; } if (L < mn) { err = mn - L; L = mn; }
  const dir = len(d) > 1e-9 ? norm(d) : [0, -1, 0];
  const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), h = l1 * Math.sqrt(1 - ca * ca);
  let p = perp(pole, dir); p = len(p) < 1e-5 ? anyPerp(dir) : norm(p);
  return { mid: add(add(a, mul(dir, l1 * ca)), mul(p, h)), end: add(a, mul(dir, L)), p: p, err: err };
}

/* Work out every joint from a pose. Returns joints, frames and a list of problems. */
function solve(spec) {
  const P = normalise(spec), warn = [];
  let F = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  F = frot(F, [0, 0, 1], -(P.lean || 0) * D);
  if (P.tilt) F = frot(F, F.x, P.tilt * D);
  if (P.roll) F = frot(F, F.y, P.roll * D);
  const curl = (P.curl || 0) * D, bend = (P.bend || 0) * D, twist = (P.twist || 0) * D;
  const frameAt = s => { const k = sstep((s - 0.03) / 0.33); let G = F; if (curl) G = frot(G, G.z, -curl * k); if (bend) G = frot(G, G.x, bend * k); if (twist) G = frot(G, G.y, twist * k); return G; };
  const ds = 0.0125, st = []; // trunk stations, from the hip line up
  let c = P.hip.slice();
  for (let s = 0; s <= 0.6251; s += ds) { const G = frameAt(s); st.push({ s: s, c: c, F: G }); c = add(c, mul(frameAt(s + ds / 2).y, ds)); }
  const below = []; c = P.hip.slice();
  for (let s = -ds; s >= -0.1126; s -= ds) { c = add(c, mul(F.y, -ds)); below.unshift({ s: s, c: c, F: F }); }
  const stations = below.concat(st);
  const at = s => { let i = Math.round((s + 0.1125) / ds); i = clamp(i, 0, stations.length - 1); return stations[i]; };
  const C = frameAt(1), SC = at(DIM.shS).c, NB = at(DIM.neckS).c;
  let Hf = C; if (P.head) Hf = frot(Hf, Hf.z, -P.head * D); if (P.turn) Hf = frot(Hf, Hf.y, P.turn * D);
  const J = { hip: P.hip, sc: SC, nb: NB, head: toW(Hf, NB, [0.012, DIM.headUp, 0]) };
  const limbs = {};
  [['R', 1], ['L', -1]].forEach(([S, sg]) => {
    /* arm */
    const hs = P['h' + S] || {}, sh = toW(C, SC, [-0.008, 0, sg * DIM.shW]);
    let T = hs.at ? hs.at : hs.c ? toW(C, SC, hs.c) : hs.s ? toW(C, sh, hs.s) : hs.d ? add(sh, hs.d) : add(sh, [0.03, -0.615, sg * 0.07]);
    let pole = hs.ew ? hs.ew : dirW(C, hs.e || [-0.35, -0.8, sg * 0.45]);
    const flat = hs.m === 'flat', hd0 = flat ? norm(hs.hd || [1, 0, 0]) : null, hn = flat ? norm(hs.hn || [0, -1, 0]) : null;
    let wrist, elbow, palm, hd, err = 0;
    if (flat) { const w = sub(sub(T, mul(hd0, 0.062)), mul(hn, 0.03)); const r = hs.elbow ? null : ik(sh, w, DIM.upper, DIM.fore, pole);
      if (r) { elbow = r.mid; wrist = r.end; err = r.err; pole = r.p; } else { elbow = add(sh, mul(norm(sub(hs.elbow, sh)), DIM.upper)); wrist = add(elbow, mul(norm(sub(w, elbow)), DIM.fore)); err = len(sub(wrist, w)) + Math.abs(len(sub(hs.elbow, sh)) - DIM.upper); }
      hd = hd0; palm = add(add(wrist, mul(hd, 0.062)), mul(hn, 0.03)); }
    else if (hs.elbow) { elbow = add(sh, mul(norm(sub(hs.elbow, sh)), DIM.upper)); const fd = norm(sub(T, elbow)); wrist = add(elbow, mul(fd, DIM.fore)); palm = add(wrist, mul(fd, DIM.palm)); hd = fd; err = len(sub(palm, T)) + Math.abs(len(sub(hs.elbow, sh)) - DIM.upper); }
    else { const r = ik(sh, T, DIM.upper, DIM.fore + DIM.palm, pole); elbow = r.mid; err = r.err; pole = r.p; const fd = norm(sub(r.end, elbow)); wrist = add(elbow, mul(fd, DIM.fore)); palm = add(wrist, mul(fd, DIM.palm)); hd = fd; }
    if (hs.elbow) { const dU = norm(sub(elbow, sh)), q = perp(sub(elbow, mix(sh, wrist, 0.5)), dU); if (len(q) > 1e-4) pole = q; }
    if (err > 0.02 && hs.reach !== false && (hs.at || hs.c || hs.elbow)) warn.push('arm ' + S + ' cannot reach its target (short by ' + err.toFixed(3) + ' m)');
    const dU = norm(sub(elbow, sh)), dF = norm(sub(wrist, elbow));
    let fU = perp(dF, dU), fF = perp(dU, dF);
    if (len(fU) > 0.04) { fU = norm(fU); fF = norm(mul(fF, -1)); }
    else { fU = perp(pole, dU); fU = len(fU) < 1e-5 ? anyPerp(dU) : norm(mul(fU, -1)); fF = perp(pole, dF); fF = len(fF) < 1e-5 ? fU : norm(mul(fF, -1)); }
    /* leg */
    const fs = P['f' + S] || {}, hj = toW(F, P.hip, [0, 0, sg * DIM.hipW]);
    const m = fs.m || (fs.at ? 'flat' : 'air');
    let fd = fs.fd ? norm(fs.fd) : null, ank, lerr = 0, knee;
    if (fs.at) {
      if (m === 'flat') { fd = fd || [1, 0, 0]; ank = add(fs.at, [0, DIM.ankle, 0]); }
      else if (m === 'toe') { fd = fd || norm([0.3, -1, 0]); ank = sub(fs.at, mul(fd, 0.155)); ank = [ank[0] - 0.012 * Math.sign(fd[0] || 1), ank[1], ank[2]]; }
      else if (m === 'heel') { fd = fd || norm([0.3, 0.95, 0]); ank = add(fs.at, [0, 0.085, 0]); }
      else if (m === 'top') { fd = fd || [-1, 0, 0]; ank = add(fs.at, [0, 0.05, 0]); }
      else ank = fs.at;
    } else ank = fs.p ? toW(F, hj, fs.p) : fs.d ? add(hj, fs.d) : add(hj, [0, -(LEG - 0.004), 0]);
    let kp = fs.k ? fs.k : add(add(F.x, [0.6, 0, 0]), mul(F.z, sg * 0.1));
    if (fs.knee) { knee = add(hj, mul(norm(sub(fs.knee, hj)), DIM.thigh)); const a2 = add(knee, mul(norm(sub(ank, knee)), DIM.shin)); lerr = len(sub(a2, ank)) + Math.abs(len(sub(fs.knee, hj)) - DIM.thigh); ank = a2;
      const dT0 = norm(sub(knee, hj)), q = perp(sub(knee, mix(hj, ank, 0.5)), dT0); if (len(q) > 1e-3) kp = q; }
    else { const r = ik(hj, ank, DIM.thigh, DIM.shin, kp); knee = r.mid; lerr = r.err; ank = r.end; kp = r.p; }
    if (lerr > 0.02 && fs.reach !== false && (fs.at || fs.knee)) warn.push('leg ' + S + ' cannot reach its target (off by ' + lerr.toFixed(3) + ' m)');
    const dT = norm(sub(knee, hj)), dS = norm(sub(ank, knee));
    let fT = perp(dS, dT), fSh = perp(dT, dS);
    if (len(fT) > 0.04) { fT = norm(mul(fT, -1)); fSh = norm(fSh); }
    else { fT = perp(kp, dT); fT = len(fT) < 1e-5 ? anyPerp(dT) : norm(fT); fSh = perp(kp, dS); fSh = len(fSh) < 1e-5 ? fT : norm(fSh); }
    if (!fd) { const pt = fs.pt == null ? 0.35 : fs.pt; fd = norm(add(mul(fSh, 1 - pt), mul(dS, pt + 0.15))); }
    let sn = perp(mul(dS, -1), fd); sn = len(sn) < 1e-4 ? anyPerp(fd) : norm(sn);
    limbs[S] = { sg: sg, sh: sh, elbow: elbow, wrist: wrist, palm: palm, hd: hd, hn: hn, dU: dU, dF: dF, fU: fU, fF: fF, hj: hj, knee: knee, ank: ank, dT: dT, dS: dS, fT: fT, fS: fSh, fd: fd, sn: sn };
    J['sh' + S] = sh; J['el' + S] = elbow; J['wr' + S] = wrist; J['h' + S] = palm; J['hj' + S] = hj; J['kn' + S] = knee; J['f' + S] = ank;
    J['toe' + S] = add(ank, add(mul(fd, 0.16), mul(sn, -0.05)));
  });
  J.hM = mix(J.hR, J.hL, 0.5); J.fM = mix(J.fR, J.fL, 0.5);
  Object.keys(J).forEach(k => { if (J[k].some(v => !isFinite(v))) warn.push('joint ' + k + ' is not a number'); });
  return { P: P, F: F, C: C, Hf: Hf, J: J, limbs: limbs, stations: stations, warn: warn };
}

/* ---------- meshes ---------- */
function mk() { return { P: [], A: [], T: [], S: [] }; }
function loft(M, rings, seg, n) { // rings: {c: centre, a: front radius vector, b: side radius vector, u, e}
  const z0 = [0, 0, 0], f = rings[0], l = rings[rings.length - 1]; // closed at both ends
  rings = [{ c: f.c, a: z0, b: z0, u: f.u }].concat(rings, [{ c: l.c, a: z0, b: z0, u: l.u }]);
  const base = M.P.length / 3;
  for (const r of rings) { const e = r.e || 2;
    for (let k = 0; k < n; k++) { const t = k / n * 2 * PI, ct = Math.cos(t), sn = Math.sin(t); let cx = ct, cz = sn;
      if (e !== 2) { cx = Math.sign(ct) * Math.pow(Math.abs(ct), 2 / e); cz = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e); }
      M.P.push(r.c[0] + r.a[0] * cx + r.b[0] * cz, r.c[1] + r.a[1] * cx + r.b[1] * cz, r.c[2] + r.a[2] * cx + r.b[2] * cz); M.A.push(r.u, ct, sn); } }
  let h = 1;
  for (let i = 0; i < rings.length - 1; i++) { const d = dot(cross(rings[i].a, rings[i].b), sub(rings[i + 1].c, rings[i].c)); if (Math.abs(d) > 1e-12) { h = d > 0 ? 1 : -1; break; } }
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) { const k2 = (k + 1) % n, a = base + i * n + k, b = base + i * n + k2, c = base + (i + 1) * n + k, d = base + (i + 1) * n + k2;
    if (h < 0) M.T.push(a, c, b, b, c, d); else M.T.push(a, b, c, b, d, c); M.S.push(seg, seg); }
}
function prof(tab, t) { // smooth lookup in a table of rows [t, v1, v2, ...]
  let i = 0; while (i < tab.length - 2 && t > tab[i + 1][0]) i++;
  const a = tab[i], b = tab[i + 1], k = sstep((t - a[0]) / (b[0] - a[0] || 1)), o = [];
  for (let j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * k); return o;
}
/* A limb part from joint A to joint B: a tube with rounded ends.
   f: front direction. lat: outer-side direction. tab rows: [t, front radius, side radius, front offset] */
function limb(M, A, B, f, lat, tab, seg, n, steps) {
  const L = len(sub(B, A)), d = norm(sub(B, A)), rings = [], cap = [[0.99, 0.12], [0.86, 0.5], [0.6, 0.8], [0.3, 0.955]];
  const ring = (t, k, ax) => { const v = prof(tab, clamp(t, 0, 1)), c = add(add(A, mul(d, t * L + ax)), mul(f, v[2] || 0)); rings.push({ c: c, a: mul(f, v[0] * k), b: mul(lat, v[1] * k), u: t + ax / L }); };
  const r0 = prof(tab, 0), r1 = prof(tab, 1), ra = (r0[0] + r0[1]) / 2, rb = (r1[0] + r1[1]) / 2;
  cap.forEach(([s, k]) => ring(0, k, -s * ra));
  for (let i = 0; i <= steps; i++) ring(i / steps, 1, 0);
  cap.slice().reverse().forEach(([s, k]) => ring(1, k, s * rb));
  loft(M, rings, seg, n);
}
const T_TORSO = [[-0.1125, 0.02, 0.03, 0, 2], [-0.09, 0.045, 0.06, -0.004, 2.2], [-0.06, 0.076, 0.106, -0.008, 2.3], [-0.03, 0.094, 0.140, -0.012, 2.4], [0, 0.106, 0.158, -0.014, 2.5],
  [0.05, 0.104, 0.156, -0.010, 2.5], [0.10, 0.094, 0.146, -0.004, 2.5], [0.16, 0.086, 0.134, 0, 2.4], [0.21, 0.086, 0.132, 0.002, 2.4], [0.27, 0.096, 0.140, 0.005, 2.5],
  [0.33, 0.110, 0.152, 0.008, 2.6], [0.39, 0.120, 0.162, 0.010, 2.6], [0.44, 0.120, 0.167, 0.008, 2.6], [0.48, 0.104, 0.172, 0.002, 2.5], [0.51, 0.082, 0.142, -0.004, 2.3],
  [0.535, 0.064, 0.096, -0.008, 2.2], [0.56, 0.054, 0.064, -0.010, 2.1], [0.60, 0.046, 0.048, -0.010, 2], [0.625, 0.02, 0.02, -0.010, 2]];
const T_UARM = [[0, 0.064, 0.061, 0], [0.25, 0.058, 0.054, 0.004], [0.5, 0.054, 0.048, 0.006], [0.8, 0.045, 0.043, 0.002], [1, 0.040, 0.039, 0]];
const T_FARM = [[0, 0.041, 0.040, 0], [0.25, 0.046, 0.046, 0.002], [0.6, 0.037, 0.039, 0], [1, 0.027, 0.031, 0]];
const T_THIGH = [[0, 0.090, 0.090, 0], [0.25, 0.088, 0.086, 0.006], [0.6, 0.072, 0.068, 0.006], [0.85, 0.059, 0.056, 0.002], [1, 0.055, 0.053, 0]];
const T_SHIN = [[0, 0.054, 0.052, 0], [0.22, 0.058, 0.053, -0.012], [0.45, 0.050, 0.047, -0.010], [0.7, 0.038, 0.037, -0.002], [1, 0.033, 0.032, 0]];
const T_NECK = [[0, 0.054, 0.056, 0], [1, 0.047, 0.047, 0]];
const T_FOOT = [[-0.062, 0.006, 0.008, 0.04], [-0.052, 0.028, 0.027, 0.038], [-0.03, 0.038, 0.035, 0.04], [0, 0.041, 0.039, 0.041], [0.05, 0.034, 0.043, 0.034], [0.10, 0.025, 0.046, 0.025], [0.14, 0.018, 0.044, 0.018], [0.165, 0.012, 0.034, 0.013], [0.176, 0.004, 0.012, 0.011]];

function bodyMesh(K) {
  const M = mk(), F = K.F;
  /* trunk */
  const rings = K.stations.map(st => { const v = prof(T_TORSO, st.s); return { c: add(st.c, mul(st.F.x, v[2])), a: mul(st.F.x, v[0]), b: mul(st.F.z, v[1]), u: st.s, e: v[3] }; });
  loft(M, rings, SEG.TORSO, 32);
  /* neck and head */
  const C = K.C, Hf = K.Hf, nb = K.stations[Math.round((0.53 + 0.1125) / 0.0125)].c, hc = K.J.head;
  limb(M, nb, add(hc, mul(Hf.y, -0.055)), C.x, C.z, T_NECK, SEG.NECK, 14, 3);
  const hr = []; for (let i = 0; i <= 14; i++) { const v = -1 + 2 * i / 14, w = Math.sqrt(Math.max(0, 1 - v * v)) || 0.03, jaw = v < 0 ? 1 - 0.2 * v * v : 1;
    hr.push({ c: add(hc, add(mul(Hf.y, 0.122 * v), mul(Hf.x, v < 0 ? 0.012 * v * v : 0))), a: mul(Hf.x, 0.102 * w * (v < 0 ? 1 - 0.1 * v * v : 1)), b: mul(Hf.z, 0.083 * w * jaw), u: v, e: 2.2 }); }
  loft(M, hr, SEG.HEAD, 20);
  /* limbs */
  ['R', 'L'].forEach(S => { const l = K.limbs[S], sg = l.sg;
    const latU = mul(cross(l.dU, l.fU), sg), latF = mul(cross(l.dF, l.fF), sg);
    limb(M, l.sh, l.elbow, l.fU, latU, T_UARM, SEG.UARM, 18, 8);
    limb(M, l.elbow, l.wrist, l.fF, latF, T_FARM, SEG.FARM, 16, 6);
    const hn = l.hn || l.fF, hw = norm(cross(l.hd, hn)), hcn = add(l.wrist, mul(l.hd, 0.058)), hrings = [];
    for (let i = 0; i <= 8; i++) { const v = -1 + 2 * i / 8, w = Math.sqrt(Math.max(0, 1 - v * v)) || 0.05; hrings.push({ c: add(hcn, mul(l.hd, 0.072 * v)), a: mul(hn, 0.024 * w), b: mul(hw, 0.043 * w), u: v, e: 2.4 }); }
    loft(M, hrings, SEG.HAND, 12);
    const latT = mul(cross(l.dT, l.fT), sg), latS = mul(cross(l.dS, l.fS), sg);
    limb(M, l.hj, l.knee, l.fT, latT, T_THIGH, SEG.THIGH, 20, 9);
    limb(M, l.knee, l.ank, l.fS, latS, T_SHIN, SEG.SHIN, 16, 8);
    const fw = norm(cross(l.fd, l.sn)), fr = T_FOOT.map(r => ({ c: add(add(l.ank, mul(l.fd, r[0])), mul(l.sn, r[3] - DIM.ankle)), a: mul(l.sn, r[1]), b: mul(fw, r[2]), u: r[0], e: 2.6 }));
    loft(M, fr, SEG.FOOT, 14);
  });
  return M;
}

/* ---------- equipment ---------- */
function sphere(M, c, r, mat, squash) { const rings = []; for (let i = 0; i <= 10; i++) { const v = -1 + 2 * i / 10, w = Math.sqrt(Math.max(0, 1 - v * v)) || 0.04; rings.push({ c: add(c, [0, r * v * (squash || 1), 0]), a: [r * w, 0, 0], b: [0, 0, r * w], u: v }); } loft(M, rings, mat, 16); }
function cyl(M, a, b, r, mat, n) { const d = norm(sub(b, a)), f = anyPerp(d), s = cross(d, f), rings = [];
  [[a, 0.01], [a, 1], [b, 1], [b, 0.01]].forEach(([c, k], i) => rings.push({ c: c, a: mul(f, r * k), b: mul(s, r * k), u: i / 3 })); loft(M, rings, mat, n || 10); }
function box(M, c, s, mat) { // c: centre of the base, s: [length x, height y, width z]
  const hx = s[0] / 2, hz = s[2] / 2, k = 0.7071 * 2, e = 9, rings = [];
  [[0.002, 0.02], [0.002, 1], [s[1], 1], [s[1], 0.02]].forEach(([y, q], i) => rings.push({ c: [c[0], c[1] + y, c[2]], a: [hx * q, 0, 0], b: [0, 0, hz * q], u: i / 3, e: e }));
  const base = M.P.length / 3; loft(M, rings, mat, 24); void base; void k;
}
function propPoint(K, v) { return typeof v === 'string' ? K.J[v] : v; }
function buildProps(K, props) {
  const solid = mk(), glass = mk(), wires = [], fit = [];
  const J = K.J;
  (props || []).forEach(p => {
    switch (p.t) {
      case 'kb': { // kettlebell or dumbbell: in a hand (on) or on the floor (at)
        const r = p.r || 0.085;
        if (p.on) { const h = propPoint(K, p.on), dir = norm(p.hang || [0, -1, 0]), c = add(h, mul(dir, r + 0.055)), sd = anyPerp(dir), w = norm(cross(dir, sd));
          sphere(solid, c, r, P_SOLID, 0.92);
          const a = add(c, mul(sd, 0.055)), b = add(c, mul(sd, -0.055)), a2 = add(h, mul(sd, 0.05)), b2 = add(h, mul(sd, -0.05));
          cyl(solid, add(a, mul(dir, -r * 0.6)), a2, 0.014, P_SOLID, 8); cyl(solid, add(b, mul(dir, -r * 0.6)), b2, 0.014, P_SOLID, 8); cyl(solid, a2, b2, 0.016, P_SOLID, 8); void w; fit.push(add(c, mul(dir, r)), a, b); }
        else { const c = [p.at[0], p.at[1] + r * 0.92, p.at[2] || 0]; sphere(solid, c, r, P_SOLID, 0.92); const top = c[1] + r * 0.55, hy = c[1] + r + 0.065;
          const a = [c[0], top, c[2] + 0.055], b = [c[0], top, c[2] - 0.055], a2 = [c[0], hy, c[2] + 0.05], b2 = [c[0], hy, c[2] - 0.05];
          cyl(solid, a, a2, 0.014, P_SOLID, 8); cyl(solid, b, b2, 0.014, P_SOLID, 8); cyl(solid, a2, b2, 0.016, P_SOLID, 8); fit.push(a2, c); }
        break; }
      case 'bar': { const y = p.at[1], x = p.at[0], w = (p.w || 1.1) / 2; cyl(solid, [x, y, -w], [x, y, w], 0.016, P_SOLID, 10);
        wires.push([[x, y, -w], [x, y - 0.25, -w], 0.5], [[x, y, w], [x, y - 0.25, w], 0.5]); fit.push([x, y + 0.03, -w * 0.6], [x, y + 0.03, w * 0.6]); break; }
      case 'trx': case 'strap': case 'band': case 'towel': { // lines from an anchor to hands or feet
        const mat = (p.t === 'band' || p.t === 'towel') ? P_BAND : P_LINE, r = p.t === 'towel' ? 0.014 : p.t === 'band' ? 0.008 : 0.007;
        const ends = p.to === 'h' ? ['hR', 'hL'] : p.to === 'f' ? ['fR', 'fL'] : [].concat(p.to);
        const from = p.from === 'f' ? ['fR', 'fL'] : p.from === 'h' ? ['hR', 'hL'] : null;
        ends.forEach((e, i) => { let b = propPoint(K, e); const a = from ? propPoint(K, from[i % from.length]) : propPoint(K, p.a || p.from);
          if (typeof e === 'string' && e[0] === 'f') b = add(b, [0, p.t === 'band' ? -0.07 : -0.02, 0]); let a1 = a; if (from && from[0][0] === 'f') a1 = add(a, [0.03, -0.07, 0]);
          cyl(solid, a1, b, r, mat, 6); if (p.t === 'trx' || p.t === 'strap') { sphere(solid, b, 0.022, P_SOLID); } });
        if (p.a && !from) { const a = propPoint(K, p.a); sphere(solid, a, 0.025, P_SOLID); if (p.fit) fit.push(a); }
        break; }
      case 'box': case 'chair': case 'bench': case 'step': case 'table': case 'sofa': case 'cushion': {
        const at = [p.at[0], p.at[1] || 0, p.at[2] || 0];
        if (p.t === 'chair') { const h = p.h || 0.45, dir = p.back == null ? -1 : p.back; box(glass, [at[0], at[1] + h - 0.05, at[2]], [0.42, 0.05, 0.42], P_GLASS);
          [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, k]) => cyl(glass, [at[0] + i * 0.19, at[1], at[2] + k * 0.19], [at[0] + i * 0.19, at[1] + h - 0.05, at[2] + k * 0.19], 0.014, P_GLASS, 6));
          if (dir) { box(glass, [at[0] + dir * 0.195, at[1] + h + 0.2, at[2]], [0.03, 0.26, 0.42], P_GLASS); [-1, 1].forEach(k => cyl(glass, [at[0] + dir * 0.195, at[1] + h, at[2] + k * 0.19], [at[0] + dir * 0.195, at[1] + h + 0.2, at[2] + k * 0.19], 0.014, P_GLASS, 6)); }
          fit.push([at[0] - 0.21, at[1], at[2] - 0.21], [at[0] + 0.21, at[1] + h + (dir ? 0.46 : 0), at[2] + 0.21]); }
        else if (p.t === 'table') { const h = p.h || 0.74, s = p.s || [1.0, 0.04, 0.9]; box(glass, [at[0], at[1] + h - s[1], at[2]], s, P_GLASS);
          [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, k]) => cyl(glass, [at[0] + i * (s[0] / 2 - 0.05), at[1], at[2] + k * (s[2] / 2 - 0.05)], [at[0] + i * (s[0] / 2 - 0.05), at[1] + h - s[1], at[2] + k * (s[2] / 2 - 0.05)], 0.02, P_GLASS, 6));
          fit.push([at[0] - s[0] / 2, at[1], at[2]], [at[0] + s[0] / 2, at[1] + h, at[2]]); }
        else { const s = p.s || (p.t === 'bench' ? [0.4, 0.45, 1.0] : p.t === 'step' ? [0.4, 0.18, 0.7] : p.t === 'sofa' ? [0.7, 0.42, 1.2] : p.t === 'cushion' ? [0.3, 0.06, 0.3] : [0.4, 0.4, 0.4]);
          box(glass, at, s, P_GLASS); fit.push([at[0] - s[0] / 2, at[1], at[2]], [at[0] + s[0] / 2, at[1] + s[1], at[2]]); }
        break; }
      case 'wall': case 'door': { // a see-through grid, never hides the body
        const x = p.x, h = p.h || 2.1, w = p.w || (p.t === 'door' ? 0.45 : 0.9), z0 = (p.z || 0) - w, z1 = (p.z || 0) + w, al = 0.55;
        wires.push([[x, 0, z0], [x, h, z0], al], [[x, 0, z1], [x, h, z1], al], [[x, h, z0], [x, h, z1], al], [[x, 0, z0], [x, 0, z1], al]);
        if (p.t === 'wall') { for (let y = 0.35; y < h; y += 0.35) wires.push([[x, y, z0], [x, y, z1], 0.22]); for (let z = z0 + 0.3; z < z1 - 0.01; z += 0.3) wires.push([[x, 0, z], [x, h, z], 0.22]); }
        else { const hz = (p.z || 0) + (p.hz == null ? 0 : p.hz); sphere(solid, [x - 0.05 * (p.side || 1), p.hy || 1.0, hz], 0.03, P_SOLID); }
        break; }
      case 'post': { const a = [p.at[0], 0, p.at[2] || 0], b = [p.at[0], p.h || 1.0, p.at[2] || 0]; cyl(glass, a, b, p.r || 0.03, P_GLASS, 8); fit.push(b); break; }
      case 'rail': { const a = propPoint(K, p.a), b = propPoint(K, p.b); cyl(solid, a, b, p.r || 0.015, P_SOLID, 8); break; }
    }
  });
  return { solid: solid, glass: glass, wires: wires, fit: fit };
}

/* ---------- drawing ---------- */
const PAL = {
  dark: { bg0: [5, 13, 34], bg1: [9, 27, 64], glow: [40, 110, 230], grid: [120, 190, 255], shadow: 0.5,
    body: [[9, 26, 62], [26, 70, 146], [84, 152, 236]], rim: [176, 222, 255],
    main: [[138, 6, 24], [238, 24, 44], [255, 72, 66]], mrim: [255, 190, 180],
    sup: [[92, 40, 70], [172, 84, 114], [228, 146, 164]], visor: [[20, 60, 110], [80, 190, 240], [190, 240, 255]],
    line: [236, 246, 255], lineA: [0.95, 0.72, 0.30], prop: [[26, 40, 66], [104, 128, 164], [200, 218, 240]], pline: [150, 226, 255], band: [[110, 86, 20], [240, 190, 60], [255, 232, 150]], glassA: 0.16, halo: [255, 44, 60] },
  light: { bg0: [244, 248, 253], bg1: [226, 235, 247], glow: [150, 185, 235], grid: [60, 100, 160], shadow: 0.22,
    body: [[104, 132, 176], [168, 192, 226], [226, 236, 250]], rim: [255, 255, 255],
    main: [[150, 12, 28], [226, 30, 46], [255, 120, 104]], mrim: [255, 220, 210],
    sup: [[190, 112, 128], [236, 160, 170], [252, 208, 212]], visor: [[40, 80, 130], [70, 120, 180], [150, 190, 230]],
    line: [16, 40, 84], lineA: [0.9, 0.75, 0.34], prop: [[120, 134, 156], [180, 192, 210], [236, 240, 248]], pline: [30, 90, 150], band: [[150, 110, 10], [226, 170, 30], [250, 214, 110]], glassA: 0.14, halo: [255, 60, 70] },
  contrast: { bg0: [0, 0, 0], bg1: [0, 0, 0], glow: [0, 0, 0], grid: [150, 150, 150], shadow: 0,
    body: [[14, 34, 78], [34, 84, 170], [110, 170, 250]], rim: [220, 240, 255],
    main: [[150, 0, 16], [255, 30, 44], [255, 140, 120]], mrim: [255, 230, 220],
    sup: [[120, 60, 84], [226, 124, 146], [255, 190, 196]], visor: [[30, 80, 130], [100, 210, 255], [210, 245, 255]],
    line: [255, 255, 255], lineA: [1, 0.9, 0.5], prop: [[50, 60, 80], [140, 160, 190], [230, 240, 255]], pline: [255, 255, 255], band: [[140, 110, 20], [255, 210, 70], [255, 240, 170]], glassA: 0.2, halo: [255, 44, 60] }
};
function ramp(r, t) { return t < 0.5 ? mix(r[0], r[1], t * 2) : mix(r[1], r[2], t * 2 - 2 + 1); }

function finish(M) { // arrays to typed arrays, plus smooth normals
  const P = new Float32Array(M.P), T = new Int32Array(M.T), N = new Float32Array(P.length);
  for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return { P: P, N: N, T: T, A: new Float32Array(M.A), S: new Uint8Array(M.S) };
}
function camera(az, el) { const a = az * D, e = el * D, c = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)];
  const f = mul(c, -1), r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return { c: c, r: r, u: u, L: norm(add(add(mul(r, -0.5), mul(u, 0.72)), mul(c, 0.55))) }; }

function raster(M, V, lay, isBody, kind, xr) {
  const P = M.P, N = M.N, n = P.length / 3, W = V.W, H = V.H, r = V.cam.r, u = V.cam.u, c = V.cam.c, L = V.cam.L, sc = V.scale;
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), nl = new Float32Array(n), nv = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2];
    sx[i] = (x * r[0] + y * r[1] + z * r[2] - V.cx) * sc + W / 2; sy[i] = H / 2 - (x * u[0] + y * u[1] + z * u[2] - V.cy) * sc; sz[i] = -(x * c[0] + y * c[1] + z * c[2]);
    nl[i] = N[j] * L[0] + N[j + 1] * L[1] + N[j + 2] * L[2]; nv[i] = N[j] * c[0] + N[j + 1] * c[1] + N[j + 2] * c[2]; }
  const T = M.T, A = M.A, S = M.S, Z = lay.z, ID = lay.id, LU = lay.lum, RI = lay.rim, CE = lay.cell;
  for (let t = 0, ti = 0; t < T.length; t += 3, ti++) { const i0 = T[t], i1 = T[t + 1], i2 = T[t + 2];
    const x0 = sx[i0], y0 = sy[i0], x1 = sx[i1], y1 = sy[i1], x2 = sx[i2], y2 = sy[i2];
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (area > -1e-9 && area < 1e-9) continue;
    let hot = false;
    if (xr) { const sg = S[ti], kv = i => kind[mus(sg, A[i * 3], Math.atan2(A[i * 3 + 2], A[i * 3 + 1]) / D)] === 1; hot = kv(i0) || kv(i1) || kv(i2); }
    const back = area > 0; if (back && !hot) continue;
    let mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
    let mny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), mxy = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    if (mnx > mxx || mny > mxy) continue;
    const inv = 1 / area, seg = S[ti], z0 = sz[i0], z1 = sz[i1], z2 = sz[i2];
    for (let y = mny; y <= mxy; y++) { const py = y + 0.5; let row = y * W + mnx;
      for (let x = mnx; x <= mxx; x++, row++) { const px = x + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv; if (w0 < -1e-5) continue;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv; if (w1 < -1e-5) continue;
        const w2 = 1 - w0 - w1; if (w2 < -1e-5) continue;
        if (hot) { const a0 = i0 * 3, a1 = i1 * 3, a2 = i2 * 3; if (kind[mus(seg, w0 * A[a0] + w1 * A[a1] + w2 * A[a2], Math.atan2(w0 * A[a0 + 2] + w1 * A[a1 + 2] + w2 * A[a2 + 2], w0 * A[a0 + 1] + w1 * A[a1 + 1] + w2 * A[a2 + 1]) / D)] === 1) xr[row] = 1; }
        if (back) continue;
        const z = w0 * z0 + w1 * z1 + w2 * z2; if (z >= Z[row]) continue; Z[row] = z;
        const l = w0 * nl[i0] + w1 * nl[i1] + w2 * nl[i2], v = w0 * nv[i0] + w1 * nv[i1] + w2 * nv[i2];
        const hl = l * 0.5 + 0.5; LU[row] = clamp(0.06 + 0.94 * hl * hl, 0, 1) * 255; const q = 1 - clamp(v, 0, 1); RI[row] = q * q * q * 255;
        if (isBody) { const a0 = i0 * 3, a1 = i1 * 3, a2 = i2 * 3; const uu = w0 * A[a0] + w1 * A[a1] + w2 * A[a2], ct = w0 * A[a0 + 1] + w1 * A[a1 + 1] + w2 * A[a2 + 1], st = w0 * A[a0 + 2] + w1 * A[a1 + 2] + w2 * A[a2 + 2];
          const th = Math.atan2(st, ct) / D; ID[row] = mus(seg, uu, th); CE[row] = (Math.floor(uu * (seg === 1 ? 20 : seg === 2 ? 3 : 7) + 40) * 5 + Math.floor((th + 180) / (seg === 1 ? 22.5 : 45)) * 3 + seg * 11) & 255; } else ID[row] = seg; } } }
}
function layer(n) { const z = new Float32Array(n); z.fill(1e9); return { z: z, id: new Uint8Array(n), lum: new Uint8Array(n), rim: new Uint8Array(n), cell: new Uint8Array(n) }; }
function edges(lay, W, H, kind, zt, wire) { // 3: outline, 2: edge of a highlighted muscle, 1: fine muscle line
  const E = new Uint8Array(W * H), ID = lay.id, Z = lay.z, CE = wire ? lay.cell : null;
  const test = (i, j) => { const a = ID[i], b = ID[j]; if (!a && !b) return; let e = 0, at = i;
    if (!a || !b) { e = 3; at = a ? i : j; } else { const dz = Z[i] - Z[j]; if (dz > zt || dz < -zt) { e = 3; at = dz < 0 ? i : j; } else if (a !== b) { const ka = kind[a], kb = kind[b]; e = (ka !== kb && (ka === 1 || kb === 1 || ka === 2 || kb === 2)) ? 2 : 1; at = i; } else if (CE && CE[i] !== CE[j]) { e = 4; at = i; } }
    if (e === 4) { if (!E[at]) E[at] = 4; } else if (e > E[at] || E[at] === 4) E[at] = e; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (x + 1 < W) test(i, i + 1); if (y + 1 < H) test(i, i + W); }
  return E;
}
function blur(src, W, H, r, passes) { let a = src, b = new Float32Array(W * H);
  for (let p = 0; p < passes * 2; p++) { const hor = p % 2 === 0, n = hor ? W : H, m = hor ? H : W, st = hor ? 1 : W, ln = hor ? W : 1;
    for (let j = 0; j < m; j++) { let acc = 0; const o = j * ln; for (let i = -r; i <= r; i++) acc += a[o + clamp(i, 0, n - 1) * st];
      for (let i = 0; i < n; i++) { b[o + i * st] = acc / (2 * r + 1); acc += a[o + clamp(i + r + 1, 0, n - 1) * st] - a[o + clamp(i - r, 0, n - 1) * st]; } }
    const t = a; a = b; b = t === src ? new Float32Array(W * H) : t; }
  return a;
}
function line2(buf, W, H, x0, y0, x1, y1, a) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (x >= 0 && y >= 0 && x < W && y < H) { const k = y * W + x; if (a > buf[k]) buf[k] = a; } } }

/* Draw one view into an RGBA block of w x h pixels. */
function lut(r) { const t = new Float32Array(768); for (let i = 0; i < 256; i++) { const c = ramp(r, i / 255); t[i * 3] = c[0]; t[i * 3 + 1] = c[1]; t[i * 3 + 2] = c[2]; } return t; }
function drawView(sc, cam, w, h, scale, centre, pal, kind, o) {
  const SS = o.ss || 2, W = w * SS, H = h * SS, n = W * H, V = { W: W, H: H, cam: cam, scale: scale * SS, cx: centre[0], cy: centre[1] };
  const hasP = sc.solid.T.length > 0, hasG = sc.glass.T.length > 0, body = layer(n), prop = hasP ? layer(n) : null, glass = hasG ? layer(n) : null;
  const xr = o.xray ? new Uint8Array(n) : null; raster(sc.body, V, body, true, kind, xr); if (hasP) raster(sc.solid, V, prop, false); if (hasG) raster(sc.glass, V, glass, false);
  const kp = new Uint8Array(256), eb = edges(body, W, H, kind, 0.03, o.wire !== false), ep = hasP ? edges(prop, W, H, kp, 0.02) : null, eg = hasG ? edges(glass, W, H, kp, 0.05) : null;
  const px = (p) => [(dot(p, cam.r) - V.cx) * V.scale + W / 2, H / 2 - (dot(p, cam.u) - V.cy) * V.scale];
  const floor = o.floor !== false;
  /* floor: grid, glow and shadow */
  const fc = sc.floorC, R = 1.7; let grid = null;
  if (floor) { grid = new Float32Array(n); const st = 0.25, x0 = Math.round((fc[0] - R) / st) * st, z0 = Math.round((fc[2] - R) / st) * st;
    for (let i = 0; i <= Math.round(2 * R / st); i++) for (let j = 0; j < 24; j++) { const t0 = -R + j * (2 * R / 24), t1 = t0 + 2 * R / 24;
      [[[x0 + i * st, 0, fc[2] + t0], [x0 + i * st, 0, fc[2] + t1]], [[fc[0] + t0, 0, z0 + i * st], [fc[0] + t1, 0, z0 + i * st]]].forEach(sg => { const m = mix(sg[0], sg[1], 0.5), dd = Math.hypot(m[0] - fc[0], m[2] - fc[2]) / R; if (dd >= 1) return; const a = Math.pow(1 - dd, 1.6), p0 = px(sg[0]), p1 = px(sg[1]); line2(grid, W, H, p0[0], p0[1], p1[0], p1[1], a); }); } }
  let wire = null; if (sc.wires.length) { wire = new Float32Array(n); sc.wires.forEach(wr => { const p0 = px(wr[0]), p1 = px(wr[1]); line2(wire, W, H, p0[0], p0[1], p1[0], p1[1], wr[2]); line2(wire, W, H, p0[0] + 1, p0[1], p1[0] + 1, p1[1], wr[2]); }); }
  const q = 4, w4 = Math.ceil(W / q), h4 = Math.ceil(H / q); let shadow = null;
  if (floor && pal.shadow > 0) { const m = new Float32Array(w4 * h4), P = sc.body.P, T = sc.body.T, s4 = V.scale / q;
    const fx = i => ((P[i] * cam.r[0] + P[i + 2] * cam.r[2] - V.cx) * s4 + w4 / 2), fy = i => (h4 / 2 - (P[i] * cam.u[0] + P[i + 2] * cam.u[2] - V.cy) * s4);
    for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3; if (P[a + 1] > 1.1) continue; const k = 1 - clamp(P[a + 1] / 1.1, 0, 1);
      const x0 = fx(a), y0 = fy(a), x1 = fx(b), y1 = fy(b), x2 = fx(c), y2 = fy(c), ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue; const inv = 1 / ar;
      const mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(w4 - 1, Math.ceil(Math.max(x0, x1, x2))), mny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), mxy = Math.min(h4 - 1, Math.ceil(Math.max(y0, y1, y2)));
      for (let y = mny; y <= mxy; y++) for (let x = mnx; x <= mxx; x++) { const qx = x + 0.5, qy = y + 0.5, w0 = ((x1 - qx) * (y2 - qy) - (x2 - qx) * (y1 - qy)) * inv, w1 = ((x2 - qx) * (y0 - qy) - (x0 - qx) * (y2 - qy)) * inv; if (w0 < 0 || w1 < 0 || w0 + w1 > 1) continue; const i = y * w4 + x; if (k > m[i]) m[i] = k; } }
    shadow = blur(m, w4, h4, Math.max(1, Math.round(0.03 * s4)), 2); }
  /* colour, with plain numbers only so it stays fast on a phone */
  const out = new Float32Array(n * 3), mm = new Float32Array(w4 * h4), fcp = px(fc), gr = 1.15 * V.scale, gry = gr * Math.max(0.16, Math.abs(cam.c[1]) * 1.6);
  const Lb = lut(pal.body), Lm = lut(pal.main), Ls = lut(pal.sup), Lv = lut(pal.visor), Lp = lut(pal.prop), Lbd = lut(pal.band), Ll = lut([pal.prop[1], pal.prop[2], [255, 255, 255]]);
  const ln = pal.line, pl = pal.pline, gw = pal.glow, gd = pal.grid, rimc = pal.rim, mr = pal.mrim, la = pal.lineA, wa = o.wireA == null ? 0.15 : o.wireA, xm = pal.main[1];
  const BID = body.id, BZ = body.z, BL = body.lum, BR = body.rim;
  let any = false;
  for (let y = 0; y < H; y++) { const ty = y / (H - 1 || 1), b0 = pal.bg0[0] + (pal.bg1[0] - pal.bg0[0]) * ty, b1 = pal.bg0[1] + (pal.bg1[1] - pal.bg0[1]) * ty, b2 = pal.bg0[2] + (pal.bg1[2] - pal.bg0[2]) * ty;
    const dy = (y - fcp[1]) / gry, dy2 = dy * dy, sy = Math.min(h4 - 1, (y / q) | 0) * w4;
    for (let x = 0; x < W; x++) { const i = y * W + x; let r = b0, g = b1, b = b2, a;
      if (floor) { if (dy2 < 1) { const dx = (x - fcp[0]) / gr, dd = dx * dx + dy2; if (dd < 1) { a = 0.22 * (1 - dd) * (1 - dd); r += (gw[0] - r) * a; g += (gw[1] - g) * a; b += (gw[2] - b) * a; } }
        if (shadow) { const sv = shadow[sy + Math.min(w4 - 1, (x / q) | 0)]; if (sv > 0.01) { a = 1 - pal.shadow * (sv > 1 ? 1 : sv); r *= a; g *= a; b *= a; } }
        const gv = grid[i]; if (gv > 0) { a = 0.2 * gv; r += (gd[0] - r) * a; g += (gd[1] - g) * a; b += (gd[2] - b) * a; } }
      if (wire) { const wv = wire[i]; if (wv > 0) { a = 0.55 * wv; r += (pl[0] - r) * a; g += (pl[1] - g) * a; b += (pl[2] - b) * a; } }
      const id = BID[i], zb = BZ[i], gid2 = hasG ? glass.id[i] : 0, pid = hasP ? prop.id[i] : 0;
      if (id || gid2 || pid) {
        let gFront = false, pFront = false;
        if (gid2) { if (glass.z[i] >= zb) { const k = glass.lum[i] * 3; a = pal.glassA + 0.1 * glass.rim[i] / 255; r += (Lp[k] - r) * a; g += (Lp[k + 1] - g) * a; b += (Lp[k + 2] - b) * a; const e = eg[i]; if (e) { a = e === 3 ? 0.75 : 0.3; r += (pl[0] - r) * a; g += (pl[1] - g) * a; b += (pl[2] - b) * a; } } else gFront = true; }
        if (pid) { if (prop.z[i] >= zb) { const L = pid === P_BAND ? Lbd : pid === P_LINE ? Ll : Lp, k = prop.lum[i] * 3; a = 0.35 * prop.rim[i] / 255; r = L[k] + (rimc[0] - L[k]) * a; g = L[k + 1] + (rimc[1] - L[k + 1]) * a; b = L[k + 2] + (rimc[2] - L[k + 2]) * a; if (ep[i] === 3) { r += (pl[0] - r) * 0.85; g += (pl[1] - g) * 0.85; b += (pl[2] - b) * 0.85; } } else pFront = true; }
        if (id) { const kd = kind[id], k = BL[i] * 3, rm = BR[i] / 255; let L, c0, c1, c2;
          if (kd === 1) { L = Lm; a = 0.5 * rm; c0 = mr[0]; c1 = mr[1]; c2 = mr[2]; mm[sy + Math.min(w4 - 1, (x / q) | 0)] = 1; any = true; }
          else if (kd === 2) { L = Ls; a = 0.4 * rm; c0 = mr[0]; c1 = mr[1]; c2 = mr[2]; }
          else if (id === VISOR) { L = Lv; a = 0.5 * rm; c0 = rimc[0]; c1 = rimc[1]; c2 = rimc[2]; }
          else { L = Lb; a = 0.62 * rm; c0 = rimc[0]; c1 = rimc[1]; c2 = rimc[2]; }
          r = L[k] + (c0 - L[k]) * a; g = L[k + 1] + (c1 - L[k + 1]) * a; b = L[k + 2] + (c2 - L[k + 2]) * a;
          if (o.debug && id >= MUS0) { const gI = (id - MUS0) >> 3, hh = gI * 137.5 % 360, f = t => { const kk = (t + hh / 60) % 6; return 255 * (1 - 0.75 * Math.max(0, Math.min(kk, 4 - kk, 1))); }, li = 0.35 + 0.65 * BL[i] / 255; r = f(5) * li; g = f(3) * li; b = f(1) * li; }
          if (xr && xr[i] && kd !== 1) { a = kd === 2 ? 0.3 : 0.42; r += (xm[0] - r) * a; g += (xm[1] - g) * a; b += (xm[2] - b) * a; }
          const e = eb[i]; if (e) { a = e === 3 ? la[0] : e === 2 ? la[1] : e === 4 ? wa : (kd ? la[2] * 1.3 : la[2]); r += (ln[0] - r) * a; g += (ln[1] - g) * a; b += (ln[2] - b) * a; } }
        if (pFront) { const L = pid === P_BAND ? Lbd : pid === P_LINE ? Ll : Lp, k = prop.lum[i] * 3; a = 0.35 * prop.rim[i] / 255; r = L[k] + (rimc[0] - L[k]) * a; g = L[k + 1] + (rimc[1] - L[k + 1]) * a; b = L[k + 2] + (rimc[2] - L[k + 2]) * a; if (ep[i] === 3) { r += (pl[0] - r) * 0.85; g += (pl[1] - g) * 0.85; b += (pl[2] - b) * 0.85; } }
        if (gFront) { const k = glass.lum[i] * 3; a = pal.glassA + 0.1 * glass.rim[i] / 255; r += (Lp[k] - r) * a; g += (Lp[k + 1] - g) * a; b += (Lp[k + 2] - b) * a; const e = eg[i]; if (e) { a = e === 3 ? 0.75 : 0.3; r += (pl[0] - r) * a; g += (pl[1] - g) * a; b += (pl[2] - b) * a; } }
      }
      const j = i * 3; out[j] = r; out[j + 1] = g; out[j + 2] = b; } }
  /* thicker outline: spread outline pixels onto their neighbours */
  { const E2 = new Uint8Array(n); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (eb[i] === 3) { E2[i - 1] = E2[i + 1] = E2[i - W] = E2[i + W] = 1; } }
    for (let i = 0; i < n; i++) if (E2[i] && eb[i] !== 3) { const j = i * 3, a = BID[i] ? la[0] * 0.75 : la[0] * 0.5; out[j] += (ln[0] - out[j]) * a; out[j + 1] += (ln[1] - out[j + 1]) * a; out[j + 2] += (ln[2] - out[j + 2]) * a; } }
  /* red glow around the working muscles */
  if (o.glow !== false && any) { const gl = blur(mm, w4, h4, Math.max(1, Math.round(0.022 * V.scale / q)), 3), hc = pal.halo;
    for (let y = 0; y < H; y++) { const sy = Math.min(h4 - 1, (y / q) | 0) * w4; for (let x = 0; x < W; x++) { const gv = gl[sy + Math.min(w4 - 1, (x / q) | 0)]; if (gv < 0.01) continue; const i = y * W + x, a = gv * (kind[BID[i]] === 1 ? 0.10 : 0.5), j = i * 3; out[j] += (hc[0] - out[j]) * a; out[j + 1] += (hc[1] - out[j + 1]) * a; out[j + 2] += (hc[2] - out[j + 2]) * a; } } }
  /* shrink to the final size */
  const res = new Uint8ClampedArray(w * h * 4), k = 1 / (SS * SS);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0; for (let yy = 0; yy < SS; yy++) { let j = ((y * SS + yy) * W + x * SS) * 3; for (let xx = 0; xx < SS; xx++, j += 3) { r += out[j]; g += out[j + 1]; b += out[j + 2]; } }
    const j = (y * w + x) * 4; res[j] = r * k; res[j + 1] = g * k; res[j + 2] = b * k; res[j + 3] = 255; }
  return res;
}

/* Build the scene for a figure: body mesh, equipment, and what to fit in the frame. */
function scene(spec) {
  const K = solve(spec), bm = bodyMesh(K), pr = buildProps(K, spec.props);
  const body = finish(bm), fit = pr.fit.slice();
  for (let i = 0; i < body.P.length; i += 3) fit.push([body.P[i], body.P[i + 1], body.P[i + 2]]);
  const J = K.J, fc = [(J.hip[0] + J.sc[0] + J.fR[0] + J.fL[0]) / 4, 0, (J.hip[2] + J.sc[2]) / 2];
  return { K: K, body: body, solid: finish(pr.solid), glass: finish(pr.glass), wires: pr.wires, fit: fit, floorC: fc };
}
function kindTable(spec) { const k = new Uint8Array(256);
  (spec.m || []).forEach(g => { const i = GI[g]; if (i != null) for (let s = 0; s < 8; s++) k[gid(i, s)] = 1; });
  (spec.s || []).forEach(g => { const i = GI[g]; if (i != null) for (let s = 0; s < 8; s++) if (!k[gid(i, s)]) k[gid(i, s)] = 2; });
  return k; }
const DEFCAM = [[40, 10], [140, 10]];
function cams(spec, which) { let cc = spec.cam || DEFCAM; if (typeof cc === 'string') cc = (DATA && DATA.cams && DATA.cams[cc]) || DEFCAM; const cs = cc.map(c => typeof c === 'number' ? [c, 12] : c); return which === 'both' || which == null ? cs : [cs[which] || cs[0]]; }

/* The whole picture as RGBA pixels. opts: {views:'both'|0|1, variant:'dark'|'light'|'contrast', ss, layout} */
function renderRGBA(spec, W, H, opts) {
  const o = opts || {}, pal = o.pal ? Object.assign({}, PAL[o.variant] || PAL.dark, o.pal) : PAL[o.variant] || PAL.dark, sc = scene(spec), kind = kindTable(spec);
  let cl = cams(spec, o.views); if (cl.length === 2 && o.order !== false) { const n = mainSeen(spec, sc); if (n[1] > n[0] * 1.15) cl = [cl[1], cl[0]]; }
  const cs = cl.map(c => camera(c[0], c[1]));
  const boxes = cs.map(cam => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; sc.fit.forEach(p => { const x = dot(p, cam.r), y = dot(p, cam.u); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }); return [x0, x1, y0, y1]; });
  const lay = (cw, ch) => Math.min.apply(null, boxes.map(b => Math.min(cw * 0.86 / (b[1] - b[0]), ch * 0.84 / (b[3] - b[2]))));
  let side = true; if (cs.length === 2) { const a = lay(W / 2, H), b = lay(W, H / 2); side = o.layout ? o.layout === 'side' : a >= b; }
  const cw = cs.length === 2 && side ? Math.floor(W / 2) : W, ch = cs.length === 2 && !side ? Math.floor(H / 2) : H, scale = Math.min(lay(cw, ch), (o.maxScale || 1e9));
  const out = new Uint8ClampedArray(W * H * 4);
  cs.forEach((cam, i) => { const b = boxes[i], cell = drawView(sc, cam, cw, ch, scale, [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2 + 0.01 * (b[3] - b[2])], pal, kind, o);
    const ox = side ? i * cw : 0, oy = side ? 0 : i * ch;
    for (let y = 0; y < ch; y++) out.set(cell.subarray(y * cw * 4, (y + 1) * cw * 4), ((y + oy) * W + ox) * 4); });
  if (cs.length === 2 && o.divider !== false) { const c = pal.grid; if (side) { for (let y = 0; y < H; y++) { const j = (y * W + cw) * 4; out[j] = (out[j] * 3 + c[0]) / 4; out[j + 1] = (out[j + 1] * 3 + c[1]) / 4; out[j + 2] = (out[j + 2] * 3 + c[2]) / 4; } } else { for (let x = 0; x < W; x++) { const j = (ch * W + x) * 4; out[j] = (out[j] * 3 + c[0]) / 4; out[j + 1] = (out[j + 1] * 3 + c[1]) / 4; out[j + 2] = (out[j + 2] * 3 + c[2]) / 4; } } }
  return { data: out, width: W, height: H, warn: sc.K.warn, side: side };
}

/* ---------- figure data: look-up with inheritance ---------- */
let DATA = null, MUSF = null;
function setData(d) { DATA = d; }
/* Where the muscles of an exercise come from: in the app, musclesOf() from js/anatomy.js reading js/muscles.js. */
function setMuscles(f) { MUSF = f; }
function has(id) { return !!(DATA && DATA.figures[id]); }
/* 4.3: a figure is shown in the app only after a person has compared it with the exercise's name, equipment and position (see docs/FIGURES.md) */
function approved(id) { return has(id) && !!(DATA.approved && DATA.approved[id]); }
function resolve(id) { // the full figure: pose, equipment, cameras and muscles
  const f = resolve0(id); if (!f || f.m || typeof id !== 'string') return f;
  const src = MUSF || (typeof root.musclesOf === 'function' ? root.musclesOf : null); if (!src) return f;
  let r = null; try { r = src(id); } catch (e) { r = null; }
  return r ? Object.assign({}, f, { m: r.main || [], s: r.sup || r.support || [] }) : f;
}
function resolve0(id, asBase) { // a figure may copy a base pose or another figure; base poses are looked up first
  const src = typeof id === 'string' ? ((DATA && (asBase ? (DATA.bases[id] || DATA.figures[id]) : (DATA.figures[id] || DATA.bases[id]))) || null) : id; if (!src) return null;
  if (!src.base) return src; if (src.base === id && asBase) return src;
  const b = resolve0(src.base, true) || {}, o = Object.assign({}, b);
  Object.keys(src).forEach(k => { if (k === 'base') return; const v = src[k];
    if (k === 'props+') { o.props = (b.props || []).concat(v); return; }
    const limbKey = /^[hf][RL]?$/.test(k), moved = limbKey && v && ['at', 'c', 's', 'd', 'p', 'knee', 'elbow'].some(q => q in v);
    if (v && typeof v === 'object' && !Array.isArray(v) && b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && !moved) o[k] = Object.assign({}, b[k], v); else o[k] = v; });
  return o;
}
/* How much of each muscle group shows in each view, in pixels of a small test picture. */
function seenViews(spec, sc) {
  sc = sc || scene(spec); const W = 200, H = 200, kind = new Uint8Array(256);
  return cams(spec, 'both').map(c => { const cam = camera(c[0], c[1]); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    sc.fit.forEach(p => { const x = dot(p, cam.r), y = dot(p, cam.u); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
    const V = { W: W, H: H, cam: cam, scale: Math.min(W * 0.9 / (x1 - x0), H * 0.9 / (y1 - y0)), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }, lay = layer(W * H), n = {};
    raster(sc.body, V, lay, true, kind, null);
    for (let i = 0; i < W * H; i++) { const b = lay.id[i]; if (b >= MUS0) { const g = GROUPS[(b - MUS0) >> 3]; n[g] = (n[g] || 0) + 1; } }
    return n; });
}
function seen(id) { const out = {}; seenViews(resolve(id)).forEach(n => Object.keys(n).forEach(g => { if (!(out[g] >= n[g])) out[g] = n[g]; })); return out; }
/* Main-muscle pixels in each of the two views: the view that shows more of them is drawn first. */
function mainSeen(spec, sc) { if (typeof spec === 'string') spec = resolve(spec); const v = seenViews(spec, sc); return v.map(n => (spec.m || []).reduce((t, g) => t + (n[g] || 0), 0)); }
function viewOrder(id) { const spec = resolve(id), n = mainSeen(spec); return n[1] > n[0] * 1.15 ? [1, 0] : [0, 1]; }

/* Check a figure. Returns a list of problems in plain words (empty when fine). */
function validate(id) {
  const f = resolve(id), out = []; if (!f) return ['no figure for "' + id + '"'];
  if (!f.m || !f.m.length) out.push('no main muscle');
  (f.m || []).concat(f.s || []).forEach(g => { if (GI[g] == null) out.push('unknown muscle "' + g + '"'); });
  (f.s || []).forEach(g => { if ((f.m || []).includes(g)) out.push('"' + g + '" is listed as both main and supporting'); });
  let K; try { K = solve(f); } catch (e) { return out.concat(['pose cannot be solved: ' + e.message]); }
  K.warn.forEach(w => out.push(w));
  const floor = f.floor == null ? 0 : f.floor;
  Object.keys(K.J).forEach(k => { if (K.J[k][1] < floor - 0.03 && !/^toe/.test(k)) out.push(k + ' is below the floor'); });
  if (!out.length) { const sv = seen(f); (f.m || []).forEach(g => { if (!(sv[g] >= 28)) out.push('main muscle "' + g + '" cannot be seen in either view'); }); }
  if (f.cam && typeof f.cam === 'string' && !(DATA && DATA.cams && DATA.cams[f.cam])) out.push('unknown camera "' + f.cam + '"');
  if (f.cam && typeof f.cam !== 'string' && f.cam.length !== 2) out.push('cam needs two views');
  return out;
}

/* ---------- in the browser ---------- */
/* Draw into a canvas. The picture is sized to the canvas on the page and recent pictures are remembered.
   opts: {views: 'both' | 0 | 1, variant, pal, key}. Returns false when there is nothing to draw yet. */
const cache = new Map(); let cacheBytes = 0;
function drawKey(canvas, id, o) { const dpr = Math.min(o.dpr || (root.devicePixelRatio || 1), 2), cw = o.width || canvas.clientWidth, ch = o.height || canvas.clientHeight;
  const W = Math.round(cw * dpr), H = Math.round(ch * dpr); return { W: W, H: H, dpr: dpr, key: (typeof id === 'string' ? id : JSON.stringify(id)) + '|' + W + 'x' + H + '|' + (o.key || o.variant || 'dark') + '|' + (o.views == null ? 'both' : o.views) }; }
function draw(canvas, id, opts) {
  const o = opts || {}, k = drawKey(canvas, id, o); if (k.W < 8 || k.H < 8) return false;
  let img = cache.get(k.key);
  if (!img) { const spec = resolve(id); if (!spec) return false;
    /* large pictures on sharp screens are drawn without extra smoothing: the screen's own pixels are fine enough, and it is three times faster */
    const r = renderRGBA(spec, k.W, k.H, Object.assign({ lw: k.dpr, ss: (k.dpr >= 2 && k.W * k.H > 250000) ? 1 : 2, wireA: Math.min(k.W, k.H) < 220 ? 0.08 : undefined }, o)); img = new ImageData(r.data, k.W, k.H);
    cache.set(k.key, img); cacheBytes += r.data.length;
    while (cacheBytes > 24e6 && cache.size > 1) { const f = cache.keys().next().value; cacheBytes -= cache.get(f).data.length; cache.delete(f); } }
  if (canvas.width !== k.W) canvas.width = k.W; if (canvas.height !== k.H) canvas.height = k.H;
  canvas.getContext('2d').putImageData(img, 0, 0); return true;
}
/* The colours of the app's current look, read from its design values (css/tokens.css), so the figures follow every look. */
function cssPal(el) {
  const cs = getComputedStyle(el), g = n => { const m = /^#?([0-9a-f]{6})$/i.exec(cs.getPropertyValue(n).trim()); return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)] : null; };
  const lo = g('--fig-lo'), hi = g('--fig-hi'), ln = g('--fig-line'), hot = g('--hot'), hh = g('--hot-hi'), wm = g('--warm'), wh = g('--warm-hi'), bg = g('--bg'), pn = g('--panel'), p2 = g('--panel2'), ac = g('--accent'), mu = g('--muted'), gold = g('--gold'), line = g('--line');
  if (!(lo && hi && ln && hot && hh && wm && wh && bg && pn && p2 && ac && mu && gold && line)) return null;
  const W = [255, 255, 255], dark = (bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11) < 128, flat = bg[0] + bg[1] + bg[2] === 0;
  return { bg0: pn, bg1: flat ? pn : p2, glow: flat ? pn : mix(p2, hi, 0.6), grid: dark ? mix(line, ac, 0.4) : line, shadow: flat ? 0 : dark ? 0.5 : 0.2,
    body: [mul(lo, 0.78), mix(lo, hi, 0.55), mix(hi, W, 0.22)], rim: mix(hi, W, 0.62), main: [mul(hot, 0.6), hot, mix(hot, hh, 0.4)], mrim: hh, sup: [mix(wm, lo, 0.55), mix(wm, lo, 0.12), mix(wm, wh, 0.55)],
    visor: [mul(ac, 0.4), ac, mix(ac, W, 0.6)], line: dark ? ln : mul(lo, 0.55), lineA: dark ? [0.95, 0.72, 0.30] : [0.9, 0.75, 0.34],
    prop: [mix(bg, mu, 0.28), mix(bg, mu, 0.62), mix(mu, dark ? W : pn, 0.6)], pline: ac, band: [mul(gold, 0.45), gold, mix(gold, W, 0.5)], glassA: 0.16, halo: hot };
}
/* Keep every <canvas data-pose="exercise id"> on the page drawn: when it appears, comes into view, or the look changes.
   data-view="0" draws the first view only (small pictures in lists). */
function watch() {
  if (typeof document === 'undefined' || typeof ImageData === 'undefined' || typeof MutationObserver === 'undefined' || !document.body) return false;
  const html = document.documentElement, look = () => html.dataset.look || 'navy'; let pk = null, pal = null;
  const opts = c => { const l = look(); if (l !== pk) { pk = l; pal = cssPal(html); } const v = c.dataset.view; return { views: v == null ? 'both' : +v, pal: pal || undefined, variant: l === 'light' ? 'light' : l === 'contrast' ? 'contrast' : 'dark', key: l }; };
  const paint = c => { if (!c.isConnected) return true; let ok = false; try { ok = draw(c, c.dataset.pose, opts(c)); } catch (e) { ok = true; } if (ok) c.dataset.drawn = look(); return ok; };
  const queue = []; let busy = false;
  const pump = () => { const c = queue.shift(); if (!c) { busy = false; return; } if (c.dataset.drawn !== look()) paint(c); setTimeout(pump, 0); };
  const later = c => { if (queue.indexOf(c) < 0) queue.push(c); if (!busy) { busy = true; setTimeout(pump, 0); } };
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.dataset.drawn !== look()) later(e.target); }), { rootMargin: '250px', scrollMargin: '250px' }) : null; /* scrollMargin: the same head start inside the app's own scrolling area, where the browser supports it */
  const take = c => { if (c.dataset.drawn === look()) return; const o = opts(c), k = c.clientWidth > 7 ? drawKey(c, c.dataset.pose, o) : null;
    if (k && cache.has(k.key)) { paint(c); return; } if (io) io.observe(c); else later(c); };
  const scan = n => { if (n.nodeType !== 1) return; if (n.matches && n.matches('canvas[data-pose]')) take(n); else if (n.querySelectorAll) n.querySelectorAll('canvas[data-pose]').forEach(take); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
  const again = () => document.querySelectorAll('canvas[data-pose]').forEach(c => { delete c.dataset.drawn; if (io) { io.unobserve(c); } take(c); });
  new MutationObserver(again).observe(html, { attributes: true, attributeFilter: ['data-look'] });
  let rt = 0; root.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(again, 200); });
  scan(document.body); return true;
}

const API = { draw: draw, renderRGBA: renderRGBA, resolve: resolve, has: has, approved: approved, validate: validate, seen: seen, viewOrder: viewOrder, mainSeen: mainSeen, solve: solve, setData: setData, setMuscles: setMuscles, watch: watch, cssPal: cssPal, GROUPS: GROUPS, DIM: DIM, PAL: PAL, version: 2 };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.IYFigure = API;
if (typeof root.IYFIG !== 'undefined') setData(root.IYFIG);
if (typeof module === 'undefined' && typeof document !== 'undefined' && !root.IYFIG_NO_WATCH) { if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch); }
})(typeof window !== 'undefined' ? window : globalThis);

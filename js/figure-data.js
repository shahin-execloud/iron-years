/* Iron Years: figure data. One entry per exercise: pose, equipment and cameras.
   Pure data, no logic. The engine is js/figure.js. The muscles of each exercise are in js/muscles.js.
   How to add a figure: docs/FIGURES.md

   Quick guide
   - Units are metres. x = forward, y = up, z = the figure's right. The floor is y = 0.
   - Standing figures face +x. Face-down figures have the head towards +x, face-up towards -x.
   - base: copy another figure or base pose, then change only what differs.
   - h / f: both hands / both feet, written for the right side and mirrored for the left.
     hR, hL, fR, fL: one side only, in true coordinates. */
(function (root) {
'use strict';

/* Camera pairs: [angle round the figure, height angle]. 0 = from the front, 90 = from the figure's right, 180 = from behind.
   A negative height looks up from floor level, which shows muscles that face the floor. */
const cams = {
  std: [[40, 10], [140, 10]], backfirst: [[140, 10], [45, 10]], front: [[28, 8], [105, 10]],
  prone: [[68, 14], [36, -16]], proneBack: [[118, 30], [62, 12]],
  supine: [[105, 26], [64, 14]], supUnder: [[112, 14], [128, -18]],
  hinge: [[138, 12], [58, 10]]
};

const BENCH = { t: 'box', s: [0.36, 0.45, 1.0] };
const bench = x => Object.assign({}, BENCH, { at: [x, 0, 0] });
const KB2 = [{ t: 'kb', on: 'hR' }, { t: 'kb', on: 'hL' }];

/* ---------- base poses ---------- */
const bases = {
  stand: { hip: [0, 0.93], f: { at: [0, 0, 0.12] }, cam: 'std' },
  walk: { hip: [0, 0.905], lean: 3, fR: { at: [0.18, 0, 0.10] }, fL: { at: [-0.30, 0, -0.10], m: 'toe' }, cam: 'std' },
  pushup: { line: { at: [0, 0], ang: 3 }, h: { at: [1.20, 0, 0.32], m: 'flat', ew: [-0.8, 0.5, 0.6] }, head: -22, cam: 'prone' },
  incline: { line: { at: [0, 0], ang: 20 }, h: { at: [1.19, 0.45, 0.30], m: 'flat', ew: [-0.8, 0.4, 0.6] }, head: -15, props: [bench(1.27)], cam: [[64, 12], [34, -8]] },
  pike: { hip: [0.50, 0.80], sh: [0.80, 0.44], f: { at: [0, 0, 0.11], m: 'toe' }, h: { at: [0.80, 0, 0.30], m: 'flat', ew: [-0.2, 0.3, 1] }, head: -5, cam: [[66, 12], [128, 16]] },
  handstand: { hip: [0, 0.87], lean: 180, f: { p: [0.02, -0.855, 0], pt: 0.2 }, h: { at: [-0.08, 0, 0.30], m: 'flat', hd: [-1, 0, 0], ew: [-0.6, 0.2, 0.8] }, props: [{ t: 'wall', x: 0.17 }], cam: [[218, 10], [130, 10]] },
  overhead: { base: 'stand', h: { s: [0.03, 0.59, 0.02], e: [0.6, -0.2, 0.8] } },
  halfkneel: { hip: [0, 0.485], fR: { knee: [0, 0.055, 0.095], at: [-0.43, 0, 0.095], m: 'top' }, fL: { at: [0.43, 0, -0.11] }, cam: 'std' },
  kneel: { hip: [0, 0.485], f: { knee: [0, 0.055, 0.10], at: [-0.43, 0, 0.10], m: 'top' }, cam: 'backfirst' },
  leanback: { line: { at: [0, 0], face: 'up', m: 'heel', ang: 40 }, h: { c: [0.17, -0.13, 0.21], e: [-1, -0.3, 0.5] }, props: [{ t: 'trx', a: [-0.55, 2.35, 0], to: 'h' }], cam: [[125, 12], [60, 10]] },
  hang: { hip: [0, 1.655], h: { at: [0.10, 2.25, 0.33], e: [-0.3, -1, 0.6] }, f: { p: [0.10, -0.85, 0], pt: 0.6 }, props: [{ t: 'bar', at: [0.10, 2.25] }], cam: 'backfirst' },
  prone: { hip: [0.86, 0.115], lean: 86, curl: -8, f: { at: [0, 0, 0.10], m: 'top' }, h: { d: [0.48, 0.10, 0.33] }, head: -10, cam: 'proneBack' },
  supine: { hip: [-0.86, 0.115], lean: -90, f: { at: [-0.42, 0, 0.11] }, h: { at: [-1.0, 0, 0.32], m: 'flat', ew: [0, 0.3, 1] }, cam: 'supine' },
  squat: { hip: [-0.25, 0.50], lean: 35, f: { at: [0, 0, 0.17], fd: [1, 0, 0.3], k: [1, 0, 0.35] }, h: { d: [0.58, 0.02, 0] }, head: -18, cam: 'std' },
  split: { hip: [0, 0.50], lean: 10, fR: { at: [0.36, 0, 0.10] }, fL: { knee: [-0.10, 0.085, -0.10], at: [-0.47, 0, -0.10], m: 'toe' }, h: { at: [0.02, 0.62, 0.20], ew: [-1, 0, 0.5] }, cam: 'std' },
  pistol: { hip: [-0.18, 0.36], lean: 42, curl: 18, fR: { at: [0, 0, 0.06] }, fL: { d: [0.84, 0.06, 0], pt: 0.5 }, h: { d: [0.57, -0.02, 0] }, head: -25, cam: 'std' },
  hinge: { hip: [-0.20, 0.84], lean: 70, f: { at: [0, 0, 0.12] }, h: { d: [0, -0.62, 0] }, head: -25, cam: 'hinge' },
  slhinge: { hip: [-0.12, 0.90], lean: 78, fR: { at: [0, 0, 0.05] }, fL: { p: [0, -0.855, 0], pt: 0.3 }, hR: { d: [0, -0.62, 0] }, hL: { d: [0.02, -0.60, -0.02] }, head: -25, cam: 'hinge' },
  bridge: { hip: [-0.40, 0.36], sh: [-0.804, 0.12], f: { at: [0, 0, 0.11] }, h: { at: [-0.22, 0, 0.30], m: 'flat', ew: [0, 0.3, 1] }, head: 20, cam: 'supUnder' },
  hamcurl: { hip: [-0.42, 0.30], sh: [-0.85, 0.12], f: { at: [0.14, 0, 0.10], m: 'heel' }, h: { at: [-0.25, 0, 0.30], m: 'flat', ew: [0, 0.3, 1] }, head: 20, cam: 'supUnder' },
  plank: { line: { at: [0, 0], ang: 8 }, h: { elbow: [1.27, 0.045, 0.205], at: [1.60, 0.03, 0.16] }, head: -15, cam: 'prone' },
  sideplank: { hip: [0.80, 0.396], lean: 72.5, roll: 90, f: { p: [0, -0.855, 0] }, hR: { elbow: [1.31, 0.045, 0], at: [1.31, 0.03, -0.33] }, hL: { s: [0, 0, -0.6] }, cam: [[295, 10], [65, 12]] },
  allfours: { hip: [0, 0.485], sh: [0.462, 0.575], f: { knee: [0, 0.055, 0.10], at: [-0.43, 0, 0.10], m: 'top' }, h: { at: [0.47, 0, 0.21], m: 'flat' }, head: -20, cam: 'proneBack' },
  bear: { hip: [0.13, 0.56], lean: 90, f: { knee: [0.16, 0.14, 0.10], at: [-0.22, 0, 0.10], m: 'toe' }, h: { at: [0.62, 0, 0.21], m: 'flat' }, head: -20, cam: 'prone' },
  curl: { base: 'stand', h: { s: [0.26, -0.22, 0], e: [-0.3, -1, 0] }, cam: 'front' },
  calf: { hip: [-0.10, 1.14], f: { at: [0, 0.18, 0.09], m: 'toe', fd: [0.7, -0.7, 0] }, hR: { at: [0.30, 1.25, 0.27] }, props: [{ t: 'box', at: [0.13, 0, 0], s: [0.4, 0.18, 0.7] }, { t: 'post', at: [0.30, 0, 0.27], h: 1.25 }], cam: [[140, 8], [70, 8]] }
};

/* ---------- one figure per exercise ---------- */
const figures = {
  /* push, horizontal */
  trx_press: { line: { at: [0, 0], ang: 45 }, h: { c: [0.13, -0.10, 0.27], e: [-1, 0.1, 0.5] }, props: [{ t: 'trx', a: [-0.25, 2.35, 0], to: 'h' }], head: -10, cam: [[62, 10], [32, -6]] },
  pushup: { base: 'pushup' },
  deficit_pu: { base: 'pushup', line: { ang: 5 }, h: { at: [1.20, 0.15, 0.33], m: 'flat', ew: [-0.9, 0.3, 0.7] }, props: [{ t: 'box', at: [1.20, 0, 0.33], s: [0.16, 0.15, 0.14] }, { t: 'box', at: [1.20, 0, -0.33], s: [0.16, 0.15, 0.14] }] },
  trx_pushup: { base: 'pushup', line: { ang: 5 }, h: { at: [1.27, 0.14, 0.30], ew: [-0.8, 0.5, 0.6] }, props: [{ t: 'trx', a: [1.27, 2.35, 0], to: 'h' }] },
  archer_pu: { base: 'pushup', hR: { at: [1.25, 0, 0.34], m: 'flat', ew: [-0.8, 0.5, 0.6] }, hL: { at: [1.20, 0, -0.72], m: 'flat', hd: [0, 0, -1] } },
  pp_pushup: { base: 'pushup', line: { ang: 5 }, h: { at: [0.98, 0, 0.27], m: 'flat', hd: [0.4, 0, 1], ew: [-0.9, 0.4, 0.4] } },
  oap_inc: { base: 'incline', line: { w: 0.30 }, hR: { at: [1.19, 0.45, 0.16], m: 'flat', ew: [-0.8, 0.3, 0.6] }, hL: { s: [0.02, -0.58, -0.03] } },
  wall_pu: { line: { at: [0, 0], m: 'flat', ang: 68 }, h: { at: [0.76, 1.27, 0.28], m: 'flat', hd: [0, 1, 0], hn: [1, 0, 0], ew: [-0.3, -0.7, 0.7] }, head: -5, props: [{ t: 'wall', x: 0.79 }], cam: 'std' },
  inc_pu: { base: 'incline' },
  band_press: { hip: [0, 0.90], lean: 8, fR: { at: [0.26, 0, 0.10] }, fL: { at: [-0.32, 0, -0.10], m: 'toe' }, h: { s: [0.57, -0.02, -0.04] }, props: [{ t: 'band', a: [-1.0, 1.3, 0], to: 'h' }, { t: 'post', at: [-1.0, 0, 0], h: 1.35 }], cam: 'std' },

  /* push, vertical */
  hk_press: { base: 'halfkneel', hR: { s: [0.02, 0.60, 0.02], e: [0.6, -0.2, 0.8] }, props: [{ t: 'kb', on: 'hR', hang: [-0.7, -0.6, 0.3] }] },
  pike_pu: { base: 'pike' },
  dbl_press: { base: 'overhead', props: [{ t: 'kb', on: 'hR', hang: [-0.7, -0.6, 0.3] }, { t: 'kb', on: 'hL', hang: [-0.7, -0.6, -0.3] }] },
  pike_elev: { base: 'pike', hip: [0.55, 0.95], sh: [0.72, 0.51], f: { at: [-0.16, 0.45, 0.11], m: 'toe' }, h: { at: [0.72, 0, 0.30], m: 'flat', ew: [-0.2, 0.3, 1] }, props: [{ t: 'box', at: [-0.24, 0, 0], s: [0.4, 0.45, 0.6] }] },
  bu_press: { base: 'stand', hR: { s: [0.14, 0.20, 0.06], e: [0.2, -1, 0.4] }, props: [{ t: 'kb', on: 'hR', hang: [0, 1, 0] }] },
  hspu_neg: { base: 'handstand', hip: [0, 1.0] },
  hspu: { base: 'handstand' },
  pike_inc: { base: 'pike', hip: [0.48, 0.84], sh: [0.88, 0.60], h: { at: [0.92, 0.45, 0.30], m: 'flat', ew: [-0.2, 0.2, 1] }, props: [bench(1.02)] },
  band_ohp: { base: 'overhead', props: [{ t: 'band', from: 'f', to: 'h' }] },

  /* pull, horizontal */
  trx_row: { base: 'leanback' },
  trx_row_p: { base: 'leanback' },
  gorilla: { hip: [-0.22, 0.68], lean: 70, f: { at: [0, 0, 0.30], fd: [1, 0, 0.3] }, hL: { at: [0.15, 0.25, -0.13] }, hR: { at: [0.10, 0.60, 0.24], ew: [-0.2, 1, 0.4] }, head: -25, props: [{ t: 'kb', at: [0.15, 0, -0.13] }, { t: 'kb', on: 'hR' }], cam: [[125, 16], [60, 10]] },
  trx_archer: { base: 'leanback', hR: { c: [0.17, -0.13, 0.21], e: [-1, -0.3, 0.5] }, hL: { s: [0.34, 0.05, -0.48] } },
  trx_1row: { base: 'leanback', hR: { c: [0.17, -0.13, 0.21], e: [-1, -0.3, 0.5] }, hL: { s: [0.05, -0.58, -0.03] }, props: [{ t: 'trx', a: [-0.55, 2.35, 0], to: ['hR'] }] },
  trx_row_fe: { base: 'leanback', cam: 'supUnder', line: { at: [0, 0.40], ang: 14 }, props: [{ t: 'trx', a: [-0.95, 2.35, 0], to: 'h' }, { t: 'box', at: [0.06, 0, 0], s: [0.4, 0.40, 0.5] }] },
  door_row: { base: 'leanback', line: { m: 'flat', ang: 68 }, h: { c: [0.20, -0.12, 0.13], e: [-1, -0.4, 0.5] }, props: [{ t: 'door', x: 0.17, hy: 1.02 }, { t: 'towel', a: [0.12, 1.02, 0], to: 'h' }] },
  band_row: { hip: [-0.06, 0.88], lean: -4, f: { at: [0, 0, 0.13] }, h: { s: [0.06, -0.24, 0.04], e: [-1, -0.1, 0.3] }, props: [{ t: 'band', a: [1.1, 1.15, 0], to: 'h' }, { t: 'post', at: [1.1, 0, 0], h: 1.2 }], cam: 'backfirst' },
  table_row: { base: 'leanback', cam: 'supUnder', line: { ang: 22 }, h: { at: [-1.10, 0.74, 0.30], ew: [0.3, -1, 0.5] }, props: [{ t: 'table', at: [-1.60, 0, 0] }] },
  kb_row: { hip: [-0.25, 0.86], lean: 80, f: { at: [0, 0, 0.12] }, hL: { at: [0.44, 0.45, -0.20], m: 'flat' }, hR: { at: [0.05, 0.78, 0.25], ew: [-0.3, 1, 0.3] }, head: -20, props: [{ t: 'box', at: [0.52, 0, -0.2], s: [0.9, 0.45, 0.36] }, { t: 'kb', on: 'hR' }], cam: [[122, 18], [62, 10]] },
  table_row_fe: { base: 'leanback', cam: 'supUnder', line: { at: [0, 0.45], ang: 3 }, h: { at: [-1.16, 0.76, 0.30], ew: [0.3, -1, 0.5] }, props: [{ t: 'table', at: [-1.66, 0, 0] }, { t: 'chair', at: [0.08, 0, 0], back: 1 }] },

  /* pull, vertical */
  scap_neg: { base: 'hang', hip: [0, 1.17], h: { at: [0.06, 2.25, 0.30] }, props: [{ t: 'bar', at: [0.06, 2.25] }] },
  chinup: { base: 'hang', h: { at: [0.10, 2.25, 0.19], e: [0.5, -1, 0.2] } },
  pullup: { base: 'hang' },
  pullup_w: { base: 'hang', 'props+': [{ t: 'kb', on: 'fM' }] },
  archer_pull: { base: 'hang', hip: [0, 1.60, 0.13], hR: { at: [0.10, 2.25, 0.40], e: [-0.3, -1, 0.6] }, hL: { at: [0.10, 2.25, -0.60], e: [-0.2, -1, -0.2] }, props: [{ t: 'bar', at: [0.10, 2.25], w: 1.6 }] },
  oapu_neg: { base: 'hang', hip: [0, 1.50], hR: { at: [0.10, 2.25, 0.21], e: [-0.2, -1, 0.5] }, hL: { c: [0.2, -0.25, -0.12], e: [-0.5, -1, -0.5] } },
  trx_ypull: { line: { at: [0, 0], face: 'up', m: 'flat', ang: 62 }, h: { s: [0.14, 0.55, 0.22] }, props: [{ t: 'trx', a: [0.45, 2.35, 0], to: 'h' }], cam: 'backfirst' },
  trx_kpull: { base: 'kneel', hip: [-0.18, 0.445], lean: 4, f: { knee: [0, 0.055, 0.11], at: [-0.42, 0, 0.11], m: 'top' }, h: { s: [0.12, 0.42, 0.06], e: [0.4, -1, 0.6] }, props: [{ t: 'trx', a: [0.05, 2.35, 0], to: 'h' }] },
  trx_kpull1: { base: 'kneel', hip: [-0.18, 0.445], lean: 4, f: { knee: [0, 0.055, 0.11], at: [-0.42, 0, 0.11], m: 'top' }, hR: { s: [0.12, 0.42, 0.0], e: [0.4, -1, 0.6] }, props: [{ t: 'trx', a: [0.05, 2.35, 0.1], to: ['hR'] }] },
  ytw: { base: 'prone' },
  band_pulldown: { base: 'kneel', h: { s: [0.10, -0.04, 0.10], e: [0, -1, 0.7] }, props: [{ t: 'band', a: [0.75, 2.1, 0], to: 'h' }] },
  floor_pd: { base: 'prone', h: { d: [0.10, 0.07, 0.33], ew: [-0.7, 0.4, 0.6] } },
  kb_pullover: { base: 'supine', h: { at: [-1.87, 0.24, 0.06], ew: [0, 1, 0.4] }, props: [{ t: 'kb', on: 'hM', hang: [-1, -0.2, 0] }], cam: [[100, 16], [128, -14]] },
  towel_iso: { base: 'stand', h: { s: [0.04, 0.32, 0.24], e: [0, -1, 0.9] }, props: [{ t: 'towel', a: 'hL', to: ['hR'] }], cam: 'backfirst' },
  door_row_high: { base: 'leanback', line: { m: 'flat', ang: 60 }, h: { c: [0.22, 0.05, 0.14], e: [-0.3, -1, 0.6] }, props: [{ t: 'door', x: 0.17, hy: 1.02 }, { t: 'towel', a: [0.17, 2.0, 0], to: 'h' }] },

  /* squat */
  goblet: { base: 'squat', h: { c: [0.22, -0.12, 0.06], e: [0, -1, 0.5] }, props: [{ t: 'kb', on: 'hM' }] },
  trx_bss: { base: 'split', hip: [0, 0.52], fL: { knee: [-0.22, 0.15, -0.10], at: [-0.52, 0.42, -0.10], m: 'top' }, props: [{ t: 'trx', a: [-0.45, 2.35, -0.1], to: ['fL'] }] },
  dfs: { base: 'squat', h: { c: [0.16, -0.05, 0.19], e: [0.4, -1, 0.3] }, props: [{ t: 'kb', on: 'hR', hang: [0.3, -1, 0.5] }, { t: 'kb', on: 'hL', hang: [0.3, -1, -0.5] }] },
  trx_pistol: { base: 'pistol', hip: [-0.22, 0.38], lean: 25, curl: 8, h: { d: [0.50, 0.22, 0] }, props: [{ t: 'trx', a: [1.5, 2.0, 0], to: 'h' }] },
  skater: { hip: [-0.15, 0.52], lean: 45, fR: { at: [0, 0, 0.07] }, fL: { knee: [-0.38, 0.16, -0.10], at: [-0.76, 0.34, -0.10], m: 'air' }, h: { d: [0.56, -0.10, 0] }, head: -25, props: [{ t: 'cushion', at: [-0.38, 0, -0.1] }], cam: 'std' },
  pistol_box: { base: 'pistol', hip: [-0.22, 0.50], lean: 35, curl: 10, fL: { d: [0.78, -0.30, 0], pt: 0.4 }, props: [{ t: 'box', at: [-0.30, 0, 0.05], s: [0.4, 0.38, 0.4] }] },
  pistol: { base: 'pistol' },
  kb_pistol: { base: 'pistol', h: { c: [0.24, -0.12, 0.06], e: [0, -1, 0.5] }, props: [{ t: 'kb', on: 'hM' }] },
  chair_sq: { base: 'squat', hip: [-0.30, 0.57], lean: 30, f: { at: [0, 0, 0.13] }, h: { d: [0.56, 0, 0] }, props: [{ t: 'chair', at: [-0.36, 0, 0] }] },
  bw_sq: { base: 'squat' },
  band_squat: { base: 'squat', h: { c: [0.14, -0.03, 0.20], e: [0.3, -1, 0.4] }, props: [{ t: 'band', from: 'f', to: 'h' }] },
  split_sq: { base: 'split' },
  bss: { base: 'split', hip: [0, 0.52], fL: { knee: [-0.22, 0.15, -0.10], at: [-0.52, 0.42, -0.10], m: 'top' }, props: [{ t: 'chair', at: [-0.60, 0, -0.1], h: 0.42, back: 0 }] },

  /* hinge */
  kb_dl: { base: 'hinge', hip: [-0.26, 0.66], lean: 60, h: { at: [0.06, 0.285, 0.05] }, props: [{ t: 'kb', on: 'hM' }] },
  sl_rdl: { base: 'slhinge', props: [{ t: 'kb', on: 'hR' }] },
  dbl_rdl: { base: 'hinge', h: { d: [0.02, -0.61, 0.04] }, props: KB2 },
  sl_rdl2: { base: 'slhinge', hL: { d: [0, -0.62, 0] }, props: KB2 },
  dbl_rdl_def: { base: 'hinge', hip: [-0.20, 0.94], lean: 78, f: { at: [0, 0.12, 0.12] }, h: { d: [0.02, -0.61, 0.04] }, props: KB2.concat([{ t: 'box', at: [0.04, 0, 0], s: [0.45, 0.12, 0.6] }]) },
  hip_bridge: { base: 'bridge' },
  good_am: { base: 'hinge', h: { at: [-0.17, 0.90, 0.21], ew: [-1, 0.2, 0.5] } },
  band_gm: { base: 'hinge', h: { c: [0.12, -0.03, 0.20], e: [0.3, -1, 0.4] }, props: [{ t: 'band', from: 'f', to: 'h' }] },
  sl_bridge: { base: 'bridge', fL: { p: [0, -0.855, 0] } },
  sl_rdl_bw: { base: 'slhinge', hR: { d: [0.25, -0.50, 0.12] }, hL: { d: [0.25, -0.50, -0.12] } },
  hip_thrust1: { hip: [-0.43, 0.47], sh: [-0.90, 0.50], fR: { at: [0, 0, 0.10] }, fL: { d: [0.30, 0.22, 0], k: [0, 1, 0] }, h: { d: [-0.12, 0.0, 0.52] }, head: 15, props: [{ t: 'box', at: [-1.26, 0, 0], s: [0.7, 0.40, 1.4] }], cam: [[100, 14], [128, -14]] },

  /* hamstrings */
  trx_curl: { base: 'hamcurl', f: { at: [0.14, 0.24, 0.10], m: 'heel' }, props: [{ t: 'trx', a: [0.35, 2.35, 0], to: 'f' }] },
  trx_curl1: { base: 'hamcurl', fR: { at: [0.14, 0.24, 0.10], m: 'heel' }, fL: { d: [0.28, 0.76, 0] }, props: [{ t: 'trx', a: [0.35, 2.35, 0.1], to: ['fR'] }] },
  nordic_neg: { hip: [0.329, 0.331], lean: 50, f: { knee: [0, 0.055, 0.10], at: [-0.43, 0, 0.10], m: 'top' }, h: { c: [0.25, -0.12, 0.16], e: [-0.3, -1, 0.5] }, props: [{ t: 'rail', a: [-0.42, 0.13, -0.35], b: [-0.42, 0.13, 0.35] }, { t: 'cushion', at: [0, 0, 0], s: [0.3, 0.02, 0.5] }], cam: [[125, 12], [60, 10]] },
  nordic: { base: 'nordic_neg', hip: [0.247, 0.407], lean: 35 },
  bridge_walk: { base: 'bridge', hip: [-0.40, 0.30], sh: [-0.83, 0.12], f: { at: [0.26, 0, 0.11], m: 'heel' } },
  slider_curl: { base: 'hamcurl', props: [{ t: 'cushion', at: [0.14, 0, 0], s: [0.3, 0.015, 0.45] }] },
  sl_slider: { base: 'hamcurl', fR: { at: [0.14, 0, 0.10], m: 'heel' }, fL: { d: [0.28, 0.76, 0] }, props: [{ t: 'cushion', at: [0.14, 0, 0.1], s: [0.3, 0.015, 0.3] }] },

  /* power */
  swing2: { base: 'hinge', hip: [-0.24, 0.80], lean: 55, f: { at: [0, 0, 0.20], fd: [1, 0, 0.2] }, h: { at: [-0.22, 0.62, 0.05] }, props: [{ t: 'kb', on: 'hM', hang: [-0.75, -0.6, 0] }] },
  swing1: { base: 'hinge', hip: [-0.24, 0.80], lean: 55, f: { at: [0, 0, 0.20], fd: [1, 0, 0.2] }, hR: { at: [-0.22, 0.62, 0.03] }, hL: { d: [0.05, -0.45, -0.28] }, props: [{ t: 'kb', on: 'hR', hang: [-0.75, -0.6, 0] }] },
  clean: { base: 'stand', hR: { c: [0.14, -0.06, 0.17], e: [0.2, -1, 0.35] }, props: [{ t: 'kb', on: 'hR', hang: [0.2, -0.6, 0.8] }] },
  clean_press: { base: 'stand', hR: { s: [0.03, 0.59, 0.02], e: [0.6, -0.2, 0.8] }, props: [{ t: 'kb', on: 'hR', hang: [-0.7, -0.6, 0.3] }] },
  snatch: { base: 'stand', hip: [-0.03, 0.91], hR: { s: [0.03, 0.59, 0.02], e: [0.6, -0.2, 0.8] }, hL: { d: [-0.1, -0.5, -0.22] }, props: [{ t: 'kb', on: 'hR', hang: [-0.7, -0.6, 0.3] }] },
  dbl_clean: { base: 'stand', h: { c: [0.14, -0.06, 0.17], e: [0.2, -1, 0.35] }, props: [{ t: 'kb', on: 'hR', hang: [0.2, -0.6, 0.8] }, { t: 'kb', on: 'hL', hang: [0.2, -0.6, -0.8] }] },

  /* jumps */
  sq_jump: { hip: [0, 1.28], lean: 2, f: { p: [0.04, -0.85, 0], pt: 0.9 }, h: { s: [0.12, 0.58, 0.04] }, cam: 'std' },
  broad: { hip: [0, 1.05], lean: 28, f: { d: [-0.30, -0.72, 0], pt: 0.8, k: [1, 0, 0] }, h: { d: [0.50, 0.30, 0.02] }, head: -15, cam: 'std' },
  bound: { hip: [0, 0.80, 0.10], lean: 25, fR: { at: [0, 0, 0.26] }, fL: { d: [-0.30, -0.50, -0.20], k: [1, 0, 0] }, hR: { d: [-0.2, -0.5, 0.15] }, hL: { d: [0.4, -0.3, 0.1] }, head: -10, cam: [[25, 10], [140, 10]] },
  sl_hop: { hip: [0.12, 0.95], lean: 15, fR: { at: [0.22, 0.2, 0.08] }, fL: { d: [-0.18, -0.58, 0], k: [1, 0, 0] }, h: { d: [0.3, -0.4, 0.12] }, props: [{ t: 'box', at: [0.27, 0, 0.05], s: [0.5, 0.2, 0.5] }], cam: 'std' },

  /* fast push-ups */
  exp_inc: { base: 'incline', line: { ang: 32 }, h: { at: [1.30, 0.56, 0.30], ew: [-0.8, 0.4, 0.6] }, props: [bench(1.36)] },
  exp_pu: { base: 'pushup', line: { ang: 14 }, h: { at: [1.29, 0.10, 0.31], ew: [-0.8, 0.5, 0.6] } },
  clap_pu: { base: 'pushup', line: { ang: 15 }, h: { at: [1.31, 0.22, 0.04], ew: [-0.5, 0.2, 1] } },

  /* core */
  deadbug: { base: 'supine', hip: [-0.86, 0.12], hR: { d: [-0.6, 0.06, 0.03] }, hL: { d: [0, 0.62, -0.02] }, fL: { d: [0.84, 0.08, 0] }, fR: { knee: [-0.86, 0.55, 0.095], at: [-0.43, 0.55, 0.095], m: 'air' } },
  bird_dog: { base: 'allfours', hR: { d: [0.6, 0, 0] }, hL: { at: [0.47, 0, -0.21], m: 'flat' }, fR: { knee: [0, 0.055, 0.095], at: [-0.43, 0, 0.095], m: 'top' }, fL: { d: [-0.85, 0, 0], pt: 0.2 } },
  back_ext: { base: 'prone', curl: -22, h: { d: [-0.5, 0.02, 0.12] } },
  plank: { base: 'plank' },
  bodysaw: { base: 'plank', line: { at: [0, 0.2], ang: -1 }, props: [{ t: 'trx', a: [0, 2.35, 0], to: 'f' }] },
  walkout: { line: { at: [0, 0], ang: 12 }, h: { at: [1.62, 0, 0.25], m: 'flat' }, head: -15, cam: 'prone' },
  trx_pike: { hip: [0.50, 0.93], sh: [0.82, 0.58], f: { at: [-0.10, 0.25, 0.10], m: 'toe' }, h: { at: [0.84, 0, 0.25], m: 'flat' }, head: 10, props: [{ t: 'trx', a: [-0.1, 2.35, 0], to: 'f' }], cam: [[66, 12], [150, -14]] },
  fallout: { line: { at: [0, 0], ang: 50 }, h: { s: [0.05, 0.60, 0] }, head: -10, props: [{ t: 'trx', a: [0.95, 2.4, 0], to: 'h' }], cam: [[62, 10], [32, -6]] },
  hollow: { hip: [0, 0.115], lean: -78, curl: 12, f: { d: [0.83, 0.20, 0], pt: 0.9 }, h: { d: [-0.58, 0.22, 0.02] }, head: 15, cam: 'supine' },
  dragon_neg: { hip: [0.36, 0.43], sh: [0, 0.13], f: { p: [0, -0.855, 0], pt: 0.8 }, h: { at: [-0.42, 0.25, 0.12], ew: [0, 1, 0.5] }, head: 10, props: [{ t: 'post', at: [-0.45, 0, 0], h: 0.5, r: 0.04 }], cam: 'supine' },
  lsit: { hip: [0, 0.36], lean: 4, f: { d: [0.855, 0.02, 0], pt: 0.8 }, h: { at: [0.06, 0.23, 0.24] }, props: [{ t: 'kb', at: [0.06, 0, 0.24] }, { t: 'kb', at: [0.06, 0, -0.24] }], cam: 'std' },

  /* carries and holds */
  sideplank: { base: 'sideplank' },
  suitcase: { base: 'walk', hR: { d: [0, -0.62, 0.03] }, props: [{ t: 'kb', on: 'hR' }] },
  rackcarry: { base: 'walk', hR: { c: [0.14, -0.06, 0.17], e: [0.2, -1, 0.35] }, props: [{ t: 'kb', on: 'hR', hang: [0.2, -0.6, 0.8] }] },
  ohcarry: { base: 'walk', hR: { s: [0.03, 0.59, 0.02], e: [0.6, -0.2, 0.8] }, props: [{ t: 'kb', on: 'hR', hang: [-0.7, -0.6, 0.3] }] },
  tgu: { hip: [0, 0.115], lean: -30, hL: { at: [-0.42, 0, -0.32], m: 'flat', hd: [-1, 0, -0.3] }, hR: { d: [0, 0.62, 0] }, fR: { at: [0.42, 0, 0.2] }, fL: { at: [0.84, 0, -0.14], m: 'heel' }, head: -25, props: [{ t: 'kb', on: 'hR', hang: [-0.5, -0.8, 0.3] }], cam: [[60, 14], [150, 14]] },
  copenhagen: { base: 'sideplank', hip: [0.80, 0.52], lean: 87, fL: { p: [0, -0.855, 0] }, fR: { p: [0.28, -0.50, 0] }, props: [{ t: 'box', at: [0, 0, 0], s: [0.45, 0.50, 0.6] }] },
  bear_hold: { base: 'bear' },
  bear_crawl: { base: 'bear', hR: { at: [0.76, 0, 0.21], m: 'flat' }, hL: { at: [0.52, 0, -0.21], m: 'flat' }, fL: { knee: [0.30, 0.165, -0.10], at: [-0.07, 0, -0.10], m: 'toe' }, fR: { knee: [0.10, 0.14, 0.10], at: [-0.28, 0, 0.10], m: 'toe' } },

  /* biceps */
  trx_curl_b: { base: 'leanback', line: { m: 'flat', ang: 55 }, h: { c: [0.22, 0.16, 0.09], e: [1, 0.3, 0.2] }, props: [{ t: 'trx', a: [0.3, 2.35, 0], to: 'h' }], cam: [[60, 10], [125, 12]] },
  hammer: { base: 'curl', props: KB2 },
  trx_curl_1: { base: 'leanback', line: { m: 'flat', ang: 55 }, hR: { c: [0.22, 0.16, 0.14], e: [1, 0.3, 0.2] }, hL: { s: [0.1, -0.5, -0.1] }, props: [{ t: 'trx', a: [0.3, 2.35, 0.14], to: ['hR'] }], cam: [[60, 10], [125, 12]] },
  kb_curl_bu: { base: 'curl', hR: { s: [0.26, -0.20, 0], e: [-0.3, -1, 0] }, hL: {}, props: [{ t: 'kb', on: 'hR', hang: [0, 1, 0] }] },
  door_curl: { base: 'leanback', line: { m: 'flat', ang: 72 }, hR: { c: [0.24, 0.02, 0.16], e: [0.3, -1, 0.2] }, hL: { s: [0.05, -0.55, -0.08] }, props: [{ t: 'door', x: 0.17, hy: 1.25, hz: 0.12 }], cam: [[60, 10], [125, 12]] },
  band_curl: { base: 'curl', h: { s: [0.22, -0.10, 0], e: [-0.2, -1, 0] }, props: [{ t: 'band', from: 'f', to: 'h' }] },
  towel_curl: { base: 'curl', h: { s: [0.27, -0.28, 0], e: [-0.2, -1, 0] }, props: [{ t: 'towel', from: 'f', to: 'h' }] },

  /* triceps */
  trx_tri: { line: { at: [0, 0], ang: 55 }, h: { c: [0.10, 0.22, 0.10], e: [1, 0.2, 0.1] }, head: -5, props: [{ t: 'trx', a: [0.1, 2.4, 0], to: 'h' }], cam: [[62, 10], [122, 12]] },
  diamond: { base: 'pushup', h: { at: [1.20, 0, 0.07], m: 'flat', ew: [-1, 0.4, 0.3] } },
  trx_tri_fe: { base: 'trx_tri', line: { ang: 40 }, props: [{ t: 'trx', a: [0.3, 2.4, 0], to: 'h' }] },
  bw_skull: { line: { at: [0, 0], ang: 18 }, h: { at: [1.42, 0.45, 0.12], m: 'flat', ew: [0.5, -1, 0.1] }, head: 5, props: [bench(1.50)], cam: [[64, 12], [118, 14]] },
  inc_cg: { base: 'incline', h: { at: [1.19, 0.45, 0.10], m: 'flat', ew: [-1, 0.3, 0.15] } },
  band_pushdown: { base: 'stand', lean: 8, h: { s: [0.27, -0.40, -0.02], e: [-0.25, -1, 0.1] }, props: [{ t: 'band', a: [0.62, 2.05, 0], to: 'h' }, { t: 'post', at: [0.62, 0, 0], h: 2.05 }], cam: [[112, 10], [55, 10]] },
  bench_dip: { hip: [0.10, 0.25], lean: -3, f: { at: [0.55, 0, 0.10] }, h: { at: [-0.08, 0.45, 0.22], m: 'flat', ew: [-1, 0.3, 0.1] }, props: [{ t: 'chair', at: [-0.25, 0, 0] }], cam: [[140, 10], [70, 10]] },

  /* calves */
  calf2: { base: 'calf' },
  calf1: { base: 'calf', fL: { d: [-0.16, -0.60, 0], k: [1, 0, 0] } },
  calf_kb: { base: 'calf', fL: { d: [-0.16, -0.60, 0], k: [1, 0, 0] }, hL: { d: [0, -0.62, -0.03] }, 'props+': [{ t: 'kb', on: 'hL' }] },

  /* balance and everyday strength */
  tandem_stand: { base: 'stand', fR: { at: [0.13, 0, 0] }, fL: { at: [-0.13, 0, 0] }, hR: { at: [-0.075, 0.93, 0.52] }, props: [{ t: 'chair', at: [0.12, 0, 0.62] }], cam: [[35, 10], [300, 10]] },
  sl_stand_sup: { base: 'stand', fL: { at: [0, 0, -0.06] }, fR: { d: [0.15, -0.60, 0] }, hL: { at: [-0.075, 0.93, -0.52] }, props: [{ t: 'chair', at: [0.12, 0, -0.62] }], cam: [[35, 10], [300, 10]] },
  step_up: { hip: [0.12, 0.95], lean: 12, fR: { at: [0.30, 0.18, 0.10] }, fL: { at: [-0.12, 0, -0.10], m: 'toe' }, hR: { at: [0.42, 1.0, 0.36] }, props: [{ t: 'box', at: [0.42, 0, 0], s: [0.5, 0.18, 0.8] }, { t: 'post', at: [0.42, 0, 0.36], h: 1.0 }], cam: 'std' },
  tandem_walk: { base: 'stand', hip: [0, 0.92], fR: { at: [0.16, 0, 0] }, fL: { at: [-0.14, 0, 0], m: 'toe' }, h: { d: [0.05, -0.52, 0.30] }, props: [{ t: 'wall', x: 0, z: -0.75, w: 0 }], cam: [[35, 10], [300, 10]] },
  sl_stand: { base: 'stand', fL: { at: [0, 0, -0.06] }, fR: { d: [0.15, -0.60, 0] }, h: { d: [0.03, -0.55, 0.22] }, cam: [[35, 10], [300, 10]] },
  floor_rise: { base: 'halfkneel', lean: 10, fR: { at: [0.43, 0, 0.11] }, fL: { knee: [0, 0.055, -0.095], at: [-0.43, 0, -0.095], m: 'top' }, hR: { at: [0.40, 0.47, 0.42], m: 'flat' }, props: [{ t: 'chair', at: [0.50, 0, 0.55], back: 1 }] },
  sl_reach: { hip: [-0.03, 0.78], lean: 8, fL: { at: [0, 0, -0.06] }, fR: { at: [0.40, 0.06, 0.10], m: 'air' }, h: { d: [0.05, -0.50, 0.28] }, cam: [[40, 10], [150, 10]] },
  wall_sit: { hip: [-0.43, 0.505], lean: 0, f: { at: [0, 0, 0.12] }, h: { d: [0.22, -0.42, 0], e: [-0.5, -0.5, 0.5] }, props: [{ t: 'wall', x: -0.56 }], cam: 'std' },
  /* 4.3: hanging from the bar, offered as something to do while resting (AREST in js/recover.js). Not a workout exercise. */
  dead_hang: { base: 'hang' },
  band_pullapart: { base: 'stand', h: { s: [0.18, 0, 0.52] }, props: [{ t: 'band', a: 'hL', to: ['hR'] }], cam: 'backfirst' }
};

/* Reviewed figures (4.3). An id is listed here after its picture has been looked at next to the exercise's name, equipment and
   position (node tests/figure-sheet.js --all folder). The app shows a posed figure only for ids in this list; any other exercise gets the
   neutral flat figure, never the figure of another exercise. After changing a pose, look at it again before leaving its id here.
   Last full review: 2026-12-19, all 134 figures. */
const approved = {};
('trx_press pushup deficit_pu trx_pushup archer_pu pp_pushup oap_inc wall_pu inc_pu band_press hk_press pike_pu dbl_press pike_elev bu_press hspu_neg hspu' +
 ' pike_inc band_ohp trx_row trx_row_p gorilla trx_archer trx_1row trx_row_fe door_row band_row table_row kb_row table_row_fe scap_neg chinup pullup pullup_w' +
 ' archer_pull oapu_neg trx_ypull trx_kpull trx_kpull1 ytw band_pulldown floor_pd kb_pullover towel_iso door_row_high goblet trx_bss dfs trx_pistol skater' +
 ' pistol_box pistol kb_pistol chair_sq bw_sq band_squat split_sq bss kb_dl sl_rdl dbl_rdl sl_rdl2 dbl_rdl_def hip_bridge good_am band_gm sl_bridge sl_rdl_bw' +
 ' hip_thrust1 trx_curl trx_curl1 nordic_neg nordic bridge_walk slider_curl sl_slider swing2 swing1 clean clean_press snatch dbl_clean sq_jump broad bound' +
 ' sl_hop exp_inc exp_pu clap_pu deadbug bird_dog back_ext plank bodysaw walkout trx_pike fallout hollow dragon_neg lsit sideplank suitcase rackcarry ohcarry' +
 ' tgu copenhagen bear_hold bear_crawl trx_curl_b hammer trx_curl_1 kb_curl_bu door_curl band_curl towel_curl trx_tri diamond trx_tri_fe bw_skull inc_cg band_pushdown' +
 ' bench_dip calf2 calf1 calf_kb tandem_stand sl_stand_sup step_up tandem_walk sl_stand floor_rise sl_reach wall_sit band_pullapart dead_hang').split(' ').forEach(function (k) { approved[k] = true; });

const IYFIG = { cams: cams, bases: bases, figures: figures, approved: approved };
if (typeof module !== 'undefined' && module.exports) module.exports = IYFIG; else { root.IYFIG = IYFIG; if (root.IYFigure) root.IYFigure.setData(IYFIG); }
})(typeof window !== 'undefined' ? window : globalThis);

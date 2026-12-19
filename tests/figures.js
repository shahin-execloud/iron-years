/* Iron Years: checks for the anatomy figures. Run:  node tests/figures.js   (needs only Node, no install)
   Check names start with the requirement they prove (US- user story, FR- functional, NFR- quality rule). */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const F = require(path.join(ROOT, 'js/figure.js')), D = require(path.join(ROOT, 'js/figure-data.js'));
F.setData(D);
const EXD = new Function(read('js/data.js') + ';return EXD')();
/* the muscles come from the app's own muscle map, as they do in the app */
const M = new Function(read('js/muscles.js') + ';return {MUSCLES,MUSCLE_MAP}')();
const musclesOf = id => { const v = (M.MUSCLE_MAP[id] || '|').split('|'), L = x => x ? x.split(',').filter(k => M.MUSCLES[k]) : []; return { main: L(v[0]), sup: L(v[1]) }; };
F.setMuscles(musclesOf);
const ids = Object.keys(EXD);

let pass = 0; const fails = [];
function t(name, fn) { try { fn(); pass++; if (process.env.VERBOSE) console.log('  ok  ' + name); } catch (e) { fails.push(name); console.log('FAIL  ' + name + '\n      ' + String(e && e.message || e).split('\n').slice(0, 6).join('\n      ')); } }
const list = a => a.slice(0, 12).join(', ') + (a.length > 12 ? ' and ' + (a.length - 12) + ' more' : '');

console.log('\nAnatomy figures');
t('FR-212 every exercise in the app has a figure', () => { const miss = ids.filter(id => !D.figures[id]); assert(!miss.length, 'no figure for: ' + list(miss)); });
/* since 4.3 a figure may also belong to something to do while resting that is not a workout exercise (AREST_OWN in js/recover.js) */
const REST_OWN = Object.keys(require(path.join(ROOT, 'js/recover.js')).AREST_OWN);
t('FR-212 no figure is left over for an exercise that does not exist', () => { const extra = Object.keys(D.figures).filter(id => !EXD[id] && !REST_OWN.includes(id)); assert(!extra.length, 'extra figures: ' + list(extra)); });
/* 4.3 (US-03): figures are reviewed, and never shared */
t('FR-07 every exercise has a reviewed figure (listed in approved in js/figure-data.js)', () => { const miss = ids.concat(REST_OWN).filter(id => !F.approved(id)); assert(!miss.length, 'not reviewed: ' + list(miss)); });
t('FR-07 the reviewed list names no figure that does not exist', () => { const extra = Object.keys(D.approved).filter(id => !D.figures[id]); assert(!extra.length, 'no such figure: ' + list(extra)); });
t('FR-08 a figure that is not on the reviewed list is not approved, so the app shows the neutral figure for it', () => { const was = D.approved.pushup; delete D.approved.pushup; try { assert.strictEqual(F.approved('pushup'), false); assert.strictEqual(F.has('pushup'), true); } finally { D.approved.pushup = was; } assert.strictEqual(F.approved('pushup'), true); assert.strictEqual(F.approved('no_such_exercise'), false); });
/* the same picture for two exercises is allowed only where the body position really is the same */
const SAME_POSITION = [['trx_row', 'trx_row_p'], ['pullup', 'dead_hang']];
t('US-03 no figure is shared between two exercises, unless the body position is identical', () => { const key = id => { const f = Object.assign({}, F.resolve(id)); delete f.m; delete f.s; return JSON.stringify(f); }, g = {};
  Object.keys(D.figures).forEach(id => { const k = key(id); (g[k] = g[k] || []).push(id); });
  const dup = Object.values(g).filter(a => a.length > 1).map(a => a.slice().sort().join('=')), ok = SAME_POSITION.map(a => a.slice().sort().join('=')); assert.deepStrictEqual(dup.filter(d => !ok.includes(d)), []); });
t('US-03 the band push-down is shown with bent elbows and the band coming from above in front, not as a straight-arm pull', () => { const f = F.resolve('band_pushdown'); assert(f.h.s[0] > 0.2 && f.h.s[1] > -0.5, 'hands in front of the body, elbows bent'); const band = f.props.find(p => p.t === 'band'); assert(band && band.a[1] > 1.8 && band.a[0] > 0.3, 'band anchored high in front'); assert.deepStrictEqual(F.validate('band_pushdown'), []); });
t('FR-212 every figure lists at least one main muscle', () => { const bad = ids.filter(id => !(F.resolve(id).m || []).length); assert(!bad.length, 'no main muscle: ' + list(bad)); });
t('FR-211 the figure can light every muscle group the app names', () => { Object.keys(M.MUSCLES).forEach(g => assert(F.GROUPS.includes(g), 'the figure has no region for ' + g)); assert(Object.keys(M.MUSCLES).length >= 15); });
t('FR-212 the figure takes each exercise\'s muscles from js/muscles.js, so there is one muscle map', () => { ids.forEach(id => { const f = F.resolve(id), m = musclesOf(id); assert.deepStrictEqual(f.m, m.main, id); assert.deepStrictEqual(f.s, m.sup, id); }); assert(!/[ ,{]m: \[/.test(read('js/figure-data.js')), 'js/figure-data.js lists muscles of its own'); });
t('FR-210 every pose can be built: limbs reach, nothing is below the floor, every main muscle can be seen', () => { const bad = []; ids.forEach(id => { const v = F.validate(id); if (v.length) bad.push(id + ': ' + v.join('; ')); }); assert(!bad.length, bad.slice(0, 8).join('\n      ')); });
t('US-207 every figure has two views', () => { ids.forEach(id => { const f = F.resolve(id), c = typeof f.cam === 'string' ? D.cams[f.cam] : (f.cam || [[0, 0], [0, 0]]); assert(c && c.length === 2, id + ' does not have two views'); }); });
t('FR-213 the view that shows more of the main muscles is drawn first, for every exercise', () => { const bad = []; ids.forEach(id => { const o = F.viewOrder(id), n = F.mainSeen(id); if (!(n[o[0]] > 0) || n[o[0]] * 1.15 < n[o[1]]) bad.push(id + ' ' + JSON.stringify(n)); }); assert(!bad.length, list(bad)); });
t('US-207 equipment is drawn for every exercise that needs it', () => {
  const need = { trx: ['trx', 'strap'], band: ['band'], kb: ['kb'], bar: ['bar'] }, bad = [];
  ids.forEach(id => { const e = EXD[id][0], types = (F.resolve(id).props || []).map(p => p.t); (e === 'barkb' ? ['bar', 'kb'] : need[e] ? [e] : []).forEach(k => { if (!need[k].some(x => types.includes(x))) bad.push(id + ' (' + k + ')'); }); });
  assert(!bad.length, 'equipment not drawn: ' + list(bad)); });
t('US-207 muscle names in the pose data are refused unless the app knows them', () => { assert(F.validate({ base: 'squat', m: ['quads', 'hams'] }).some(x => /unknown muscle "hams"/.test(x))); });
t('FR-213 main muscles are drawn red and the picture is the size asked for', () => { const r = F.renderRGBA(F.resolve('goblet'), 240, 150, {}); assert.strictEqual(r.data.length, 240 * 150 * 4); let red = 0; for (let i = 0; i < r.data.length; i += 4) if (r.data[i] > 200 && r.data[i + 1] < 90 && r.data[i + 2] < 100) red++; assert(red > 150, 'only ' + red + ' red pixels'); });
t('FR-208 the figure can be drawn in the colours of a look', () => { const pal = { bg0: [255, 255, 255], bg1: [255, 255, 255], main: [[0, 90, 0], [0, 200, 0], [0, 255, 0]], halo: [0, 255, 0] }, r = F.renderRGBA(F.resolve('goblet'), 200, 130, { pal: pal }); let green = 0, red = 0; for (let i = 0; i < r.data.length; i += 4) { if (r.data[i + 1] > 150 && r.data[i] < 80) green++; if (r.data[i] > 200 && r.data[i + 1] < 90) red++; } assert(green > 100 && red === 0, green + ' ' + red); assert.strictEqual(r.data[0], 255); });
t('FR-215 the light and high-contrast variants draw', () => { ['light', 'contrast'].forEach(v => { const r = F.renderRGBA(F.resolve('pullup'), 160, 100, { variant: v }); assert(r.data.some((x, i) => i % 4 === 0 && x > 200)); }); });
t('FR-215 a figure draws the same way every time', () => { const a = F.renderRGBA(F.resolve('plank'), 160, 100, {}), b = F.renderRGBA(F.resolve('plank'), 160, 100, {}); assert(Buffer.from(a.data.buffer).equals(Buffer.from(b.data.buffer))); });
t('NFR-16 figures are plain data: the whole list survives being saved as text', () => { assert.deepStrictEqual(JSON.parse(JSON.stringify(D.figures)), D.figures); assert.deepStrictEqual(JSON.parse(JSON.stringify(D.bases)), D.bases); });
t('NFR-16 a new figure can copy an existing one and change one thing', () => { const f = F.resolve({ base: 'squat', m: ['quads'], s: [] }); assert.deepStrictEqual(f.m, ['quads']); assert(f.hip && f.f, 'pose was not copied'); assert.deepStrictEqual(F.validate({ base: 'squat', m: ['quads'], s: [] }), []); });
t('NFR-16 the check explains a broken figure in plain words', () => { const v = F.validate({ base: 'stand', hR: { at: [3, 3, 3] }, m: ['wings'] }); assert(v.some(x => /unknown muscle/.test(x)) && v.some(x => /cannot reach/.test(x)), v.join('; ')); });
t('NFR-12 the figure files stay small (under 150 KB together)', () => { const n = fs.statSync(path.join(ROOT, 'js/figure.js')).size + fs.statSync(path.join(ROOT, 'js/figure-data.js')).size; assert(n < 150000, n + ' bytes'); });
t('NFR-02 the figure files are in the offline list and loaded by the app', () => { const sw = read('sw.js'), ix = read('index.html'); ['js/figure-data.js', 'js/figure.js'].forEach(f => { assert(sw.includes("'./" + f + "'"), f + ' is not in sw.js'); assert(ix.includes('src="' + f + '"'), f + ' is not loaded by index.html'); }); });
t('NFR-03 the figure files load nothing from other websites', () => { ['js/figure.js', 'js/figure-data.js'].forEach(f => assert(!/https?:\/\//.test(read(f)), f + ' contains a web address')); });
t('NFR-11 a figure draws quickly (under 0.3 s at phone size on this machine)', () => { const s = F.resolve('trx_row'); F.renderRGBA(s, 680, 425, {}); const t0 = Date.now(); F.renderRGBA(s, 680, 425, {}); const ms = Date.now() - t0; assert(ms < 300, ms + ' ms'); });

console.log('\n' + pass + ' figure checks passed' + (fails.length ? ', ' + fails.length + ' FAILED' : ''));
process.exit(fails.length ? 1 : 0);

/* Iron Years: save figures as PNG pictures, to look at them without a browser. Needs only Node.
     node tests/figure-sheet.js out.png pushup goblet pullup      a sheet of the named exercises
     node tests/figure-sheet.js --all out-folder                  every exercise, 12 per sheet
     VAR=light  or  VAR=contrast  picks another look. */
'use strict';
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const ROOT = path.join(__dirname, '..'), F = require(path.join(ROOT, 'js/figure.js')), D = require(path.join(ROOT, 'js/figure-data.js'));
F.setData(D);
const M = new Function(fs.readFileSync(path.join(ROOT, 'js/muscles.js'), 'utf8') + ';return {MUSCLES,MUSCLE_MAP}')();
F.setMuscles(id => { const v = (M.MUSCLE_MAP[id] || '|').split('|'), L = x => x ? x.split(',').filter(k => M.MUSCLES[k]) : []; return { main: L(v[0]), sup: L(v[1]) }; });
function png(rgba, w, h) {
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(Buffer.concat([Buffer.from(t), d])) >>> 0, 8 + d.length); return b; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function sheet(ids, file, cols) {
  const cw = 520, ch = 300; cols = cols || Math.min(3, ids.length); const rows = Math.ceil(ids.length / cols), W = cw * cols, H = ch * rows, out = new Uint8ClampedArray(W * H * 4);
  ids.forEach((id, i) => { const spec = F.resolve(id); if (!spec) { console.log('no figure for', id); return; }
    const r = F.renderRGBA(spec, cw, ch, { variant: process.env.VAR || 'dark' }), ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
    for (let y = 0; y < ch; y++) out.set(r.data.subarray(y * cw * 4, (y + 1) * cw * 4), ((y + oy) * W + ox) * 4);
    const v = F.validate(id); if (v.length) console.log('  ' + id + ': ' + v.join('; ')); });
  fs.writeFileSync(file, png(out, W, H)); console.log(file + '  ←  ' + ids.map((x, i) => (i + 1) + ' ' + x).join(', '));
}
const a = process.argv.slice(2);
if (a[0] === '--all') { const dir = a[1] || 'figure-sheets', ids = Object.keys(D.figures); fs.mkdirSync(dir, { recursive: true }); for (let i = 0; i < ids.length; i += 12) sheet(ids.slice(i, i + 12), path.join(dir, 'sheet-' + String(i / 12 + 1).padStart(2, '0') + '.png'), 3); }
else if (a.length >= 2) sheet(a.slice(1), a[0]);
else console.log('Usage: node tests/figure-sheet.js out.png id [id ...]   or   node tests/figure-sheet.js --all folder');

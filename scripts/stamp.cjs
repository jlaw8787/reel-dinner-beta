#!/usr/bin/env node
/* After changing a script or style: node scripts/stamp.cjs. Puts each file's new version on its link, so phones never run an old copy. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..');
for (const p of ['index.html', 'refreshments.html']) {
  const f = path.join(R, p), h = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, h.replace(/(<script src=")(\/?)([\w.-]+\.js)(\?v=\w+)?"/g, (m, a, s, n) => fs.existsSync(path.join(R, n)) ? `${a}${s}${n}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(R, n))).digest('hex').slice(0, 8)}"` : m));
}

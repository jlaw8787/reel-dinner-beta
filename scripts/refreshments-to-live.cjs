#!/usr/bin/env node
/* Puts the Refreshment Station into a copy of the live repo (jlaw8787/movie-night-spinner). Only run it when Josh says deploy.
     node scripts/refreshments-to-live.cjs <path to a fresh live checkout>
   Then, in the live checkout: node scripts/build-data.cjs, run tests/*.test.cjs, commit, push main, run Publish site.
   It copies the page, its pictures, the Candy bar card and search, and the sitemap line. It swaps the beta share picture address,
   swaps noindex for the live address, and never touches sw.js. It stops if live's copy of a file has changed since 1 Jan 2027. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const B = path.join(__dirname, '..'), L = path.resolve(process.argv[2] || '');
const die = m => { console.error('STOPPED, nothing copied: ' + m); process.exit(1); };
if (!process.argv[2] || !fs.existsSync(path.join(L, 'docs/HANDOFF.md')) || L === B) die('give the path to the live repo');
const md5 = p => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
const WAS = {
  "popcorn-bar.js": "d93409cf862185bd0eb34d292c4a07dc",
  "candy-cine.js": "4880fff5c0e91de62b908ab3c91fd602",
  "snack-lab.js": "5dc4faaa1616b6143fecef27d6b16a94"
};
for (const [f, h] of Object.entries(WAS)) {
  const now = md5(path.join(L, f));
  if (now !== h && now !== md5(path.join(B, f))) die(f + ' has changed on live. Merge it by hand first');
}
let h = fs.readFileSync(path.join(B, 'refreshments.html'), 'utf8');
const swap = (a, b) => { if (h.split(a).length !== 2) die('expected once in refreshments.html: ' + a); h = h.replace(a, b); };
swap('<meta name="robots" content="noindex,nofollow">', '<link rel="canonical" href="https://reeldinner.com/refreshments">');
swap('https://beta.reeldinner.com/assets/snacks/drinks/share.jpg', 'https://reeldinner.com/assets/snacks/drinks/share.jpg');
if (/noindex|beta\.reeldinner/.test(h)) die('beta words left in refreshments.html');
const seoP = path.join(L, 'scripts/build-seo.cjs');
let seo = fs.readFileSync(seoP, 'utf8');
if (!seo.includes("'choctop', 'refreshments']")) {
  if (!seo.includes("['popcorn', 'choctop']")) die('the sitemap line in scripts/build-seo.cjs has moved');
  seo = seo.replace("['popcorn', 'choctop']", "['popcorn', 'choctop', 'refreshments']").replace('the two snack labs', 'the snack labs');
}
fs.writeFileSync(seoP, seo);
/* live's privacy page has words beta's does not, so only the drinks order line goes across */
const privP = path.join(L, 'privacy.html'), line = fs.readFileSync(path.join(B, 'privacy.html'), 'utf8').match(/<li>Your drinks order from the Refreshment Station.*<\/li>\n/)[0];
let priv = fs.readFileSync(privP, 'utf8');
if (!priv.includes(line)) {
  const after = priv.match(/<li>Your Mystery night:.*<\/li>\n/);
  if (!after) die('the device list in privacy.html has moved');
  priv = priv.replace(after[0], after[0] + line);
}
fs.writeFileSync(privP, priv);
fs.writeFileSync(path.join(L, 'refreshments.html'), h);
for (const f of Object.keys(WAS)) fs.copyFileSync(path.join(B, f), path.join(L, f));
fs.rmSync(path.join(L, 'assets/snacks/drinks'), { recursive: true, force: true });
fs.cpSync(path.join(B, 'assets/snacks/drinks'), path.join(L, 'assets/snacks/drinks'), { recursive: true });
console.log('Refreshment Station copied. Next: node scripts/build-data.cjs in the live repo, then the tests.');

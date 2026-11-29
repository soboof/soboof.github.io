/* ═══════════════════════════════════════════════════════════════════════════
   THE SOCIAL PREVIEW IMAGES (og:image), RETAKEN

   What a link to the site shows when it is shared (WhatsApp, LinkedIn,
   Facebook, X, iMessage) and what search engines can use as the page's
   picture: one 1200×630 JPEG per page, in assets/img/og/.

     assets/img/og/<page>.jpg        each page in data/pages.js, photographed as it
                                     stands: the top of the page, night mode, at a
                                     slightly narrow width so its text still reads
                                     when a feed shrinks the picture
     assets/img/og/work/<slug>.jpg   each piece in data/artworks.js, drawn as a card:
                                     its first photo beside its name, line and code

   The build uses a card when there is one and the page's own photo when there
   is not, so a new piece is shared with its photo until this is run again.

   Rendering needs a browser, so unlike the build this needs Playwright:
     npm i --no-save playwright-core     (once; node_modules/ is git-ignored)
     node og.js                          everything
     node og.js mirbreak space-fox       only these pages / pieces
   It serves the repo itself on a spare local port; nothing else needs to run.
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');

const REPO = __dirname;
const PAGES = require('./data/pages.js');
const ARTWORKS = require('./data/artworks.js');
const OUT = 'assets/img/og';
const W = 1200, H = 630;
const PAGE_WIDTH = 1000;                       // CSS width a page is photographed at
const HIDE = '#theme-toggle,#sys-state,#scene-state-hud{display:none!important}';

function playwright() {
  for (const m of ['playwright-core', 'playwright']) {
    try { return require(m); } catch (_) { /* try the next */ }
  }
  console.error('og.js needs Playwright: run  npm i --no-save playwright-core  then try again.');
  process.exit(1);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.obj': 'text/plain', '.gltf': 'model/gltf+json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

/** The repo, served read-only on a spare port: pages load exactly as on soboof.com. */
function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(REPO, p);
    if (!file.startsWith(REPO)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok(server)));
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dataUrl = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(REPO, file)).toString('base64')}`;

/** One piece's card: photo on the right, words on the left, the logo underneath. */
function card(a) {
  const sprite = fs.readFileSync(path.join(REPO, 'assets/brand/soboof.svg'), 'utf8');
  const vb = (sprite.match(/<symbol id="logo" viewBox="([^"]+)"/) || [])[1] || '0 0 2285.84 967.68';
  const photo = dataUrl(`assets/img/${a.imgPrefix}-01.jpg`, 'image/jpeg');
  const size = a.dims ? `${a.dims.l}×${a.dims.w}×${a.dims.h} cm` : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#15140f}
  body{position:relative;font-family:'Syne',sans-serif;color:#ece6d6}
  .photo{position:absolute;top:0;right:0;width:540px;height:${H}px;object-fit:cover;object-position:${a.ogFocus || '50% 50%'}}
  .edge{position:absolute;top:0;right:540px;width:2px;height:${H}px;background:linear-gradient(#e8c54700,#e8c547aa,#e8c54700)}
  .left{position:absolute;left:64px;top:60px;bottom:52px;width:540px;display:flex;flex-direction:column}
  .kicker{font:500 17px 'DM Mono',monospace;letter-spacing:.22em;color:#e8c547;text-transform:uppercase}
  .kicker:before{content:'';display:inline-block;width:36px;height:1px;background:#e8c547;vertical-align:middle;margin-right:14px}
  h1{font-weight:800;font-size:76px;line-height:.98;letter-spacing:-.01em;color:#e8c547;margin:30px 0 0}
  .sub{font-weight:400;font-size:27px;line-height:1.3;color:#cfd6dc;margin-top:22px}
  .meta{font:400 16px 'DM Mono',monospace;letter-spacing:.06em;color:#9b937f;margin-top:22px;text-transform:uppercase}
  .foot{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between}
  .foot svg{height:70px;width:auto;color:#e8c547}
  .url{font:500 16px 'DM Mono',monospace;letter-spacing:.18em;color:#9b937f}
</style></head><body>
<div style="display:none">${sprite}</div>
<img class="photo" src="${photo}" alt="">
<div class="edge"></div>
<div class="left">
  <div class="kicker">Mirbreak · ${esc(a.code)}</div>
  <h1 id="card-name">${esc(a.name)}</h1>
  <div class="sub">${esc(a.subtitle.replace(/\s*—\s*/g, ': '))}</div>
  <div class="meta">Hand-cut Ayeneh-Kari mirror · ${esc(a.editionSpec)}${size ? ' · ' + size : ''}</div>
  <div class="foot">
    <svg viewBox="${vb}" fill="currentColor" aria-hidden="true"><use href="#logo"/></svg>
    <span class="url">SOBOOF.COM</span>
  </div>
</div>
</body></html>`;
}

async function shoot(page, file) {
  const png = await page.screenshot({ type: 'png' });
  const jpg = await page.evaluate(async ({ b64, W, H }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, { b64: png.toString('base64'), W, H });
  fs.mkdirSync(path.dirname(path.join(REPO, file)), { recursive: true });
  fs.writeFileSync(path.join(REPO, file), Buffer.from(jpg, 'base64'));
  console.log(`  ✓ ${file}`);
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const want = k => !only.size || only.has(k);
  const { chromium } = playwright();
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

  /* The pages, as they stand. */
  const pctx = await browser.newContext({ viewport: { width: PAGE_WIDTH, height: Math.round(PAGE_WIDTH * H / W) }, deviceScaleFactor: 2 * W / PAGE_WIDTH });
  await pctx.addInitScript(() => localStorage.setItem('soboof.theme', 'night'));
  const page = await pctx.newPage();
  for (const [key, p] of Object.entries(PAGES)) {
    if (!want(key)) continue;
    await page.goto(base + p.url, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: HIDE });
    await page.waitForTimeout(4500);            // the 3D scenes settle and the intro finishes
    await shoot(page, `${OUT}/${key}.jpg`);
  }
  await pctx.close();

  /* The pieces, as cards. */
  const cctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const cpage = await cctx.newPage();
  for (const a of ARTWORKS) {
    if (!want(a.slug)) continue;
    await cpage.setContent(card(a), { waitUntil: 'networkidle' });
    await cpage.evaluate(async () => {
      await document.fonts.ready;
      const h = document.getElementById('card-name');   // long names step down until they fit: two lines, no word wider than the column
      const text = document.createRange(); text.selectNodeContents(h);   // the words themselves, overflow included
      let s = 76;
      while ((h.offsetHeight > 2 * s * 1.0 || text.getBoundingClientRect().width > h.clientWidth) && s > 40) { s -= 2; h.style.fontSize = s + 'px'; }
    });
    await shoot(cpage, `${OUT}/work/${a.slug}.jpg`);
  }
  await browser.close();
  server.close();
}

module.exports = { card };

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });

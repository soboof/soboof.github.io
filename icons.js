/* ═══════════════════════════════════════════════════════════════════════════
   THE PHONE AND SEARCH ICONS, FROM THE TAB ICON

   brand.js makes assets/brand/favicon.svg from the mark. Browsers draw that in
   the tab, but the places outside the browser want pictures, not drawings:

     favicon.ico                         16, 32 and 48 px: search engines and older browsers
     apple-touch-icon.png                180 px, square, no transparency: iPhone and iPad
                                         "Add to Home Screen" (iOS rounds the corners itself)
     assets/brand/icon-192.png           Android home screen and app list
     assets/brand/icon-512.png           Android splash screen
     assets/brand/icon-maskable-512.png  Android launchers that cut icons into their own
                                         shape: full bleed, the mark kept inside the safe zone
     site.webmanifest                    lists the Android icons, the name and the colours

   The two at the root keep fixed URLs on purpose: phones and search engines
   also look for them there without being told.

   Rendering an SVG needs a browser, so unlike the build this needs Playwright:
     npm i --no-save playwright-core     (once; node_modules/ is git-ignored)
     node icons.js
   The build warns when the mark has changed since the icons were last made.
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';

const fs = require('fs');
const path = require('path');
const BRAND = require('./brand.js');

const REPO = __dirname;
const GROUND = '#1a1814';                 // the favicon's dark ground
const MANIFEST = 'site.webmanifest';

/* What to draw: [file, size, kind]. kind 'tab' is favicon.svg as it stands
   (rounded corners); 'full' is full bleed with the mark at its size times the
   factor given, centred. */
const OUT = [
  ['apple-touch-icon.png',               180, 'full', 0.9],
  ['assets/brand/icon-192.png',          192, 'tab'],
  ['assets/brand/icon-512.png',          512, 'tab'],
  ['assets/brand/icon-maskable-512.png', 512, 'full', 0.66],
];
const ICO_SIZES = [16, 32, 48];

function playwright() {
  for (const m of ['playwright-core', 'playwright']) {
    try { return require(m); } catch (_) { /* try the next */ }
  }
  console.error('icons.js needs Playwright to draw the SVG: run  npm i --no-save playwright-core  then try again.');
  process.exit(1);
}

/** favicon.svg, either as it stands or full bleed with the mark scaled about the centre. */
function variant(svg, kind, factor) {
  if (kind === 'tab') return svg;
  const side = Number(svg.match(/viewBox="0 0 ([\d.]+)/)[1]);
  const c = side / 2;
  return svg
    .replace(/<rect([^>]*?) rx="[^"]*"/, '<rect$1')
    .replace(/(<rect[^>]*\/>)(<g[\s\S]*<\/g>)(<\/svg>)/,
      `$1<g transform="translate(${c} ${c}) scale(${factor}) translate(${-c} ${-c})">$2</g>$3`);
}

/** An .ico holding PNGs, which every current browser and search engine reads. */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size % 256, e); head.writeUInt8(size % 256, e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map(p => p.data)]);
}

async function main() {
  const svg = fs.readFileSync(path.join(REPO, 'assets/brand/favicon.svg'), 'utf8');
  const { fv } = BRAND.status(REPO);
  const { chromium } = playwright();
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const draw = async (source, size) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<style>html,body{margin:0;background:transparent}img{display:block;width:${size}px;height:${size}px}</style>` +
      `<img src="data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}">`);
    await page.waitForFunction(() => document.images[0].complete);
    return page.screenshot({ type: 'png', omitBackground: true });
  };

  for (const [file, size, kind, factor] of OUT) {
    fs.writeFileSync(path.join(REPO, file), await draw(variant(svg, kind, factor), size));
    console.log(`  ✓ ${file}  ${size}px`);
  }
  const pngs = [];
  for (const size of ICO_SIZES) pngs.push({ size, data: await draw(svg, size) });
  fs.writeFileSync(path.join(REPO, 'favicon.ico'), ico(pngs));
  console.log(`  ✓ favicon.ico  ${ICO_SIZES.join(', ')}px`);
  await browser.close();

  const manifest = {
    name: 'Soboof',
    short_name: 'Soboof',
    description: 'A design studio in Leeuwarden working in 3D, graphics and fabrication.',
    start_url: '/',
    scope: '/',
    display: 'minimal-ui',
    background_color: '#15140f',
    theme_color: '#15140f',
    icons: [
      { src: `/assets/brand/icon-192.png?v=${fv}`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `/assets/brand/icon-512.png?v=${fv}`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `/assets/brand/icon-maskable-512.png?v=${fv}`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  fs.writeFileSync(path.join(REPO, MANIFEST), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`  ✓ ${MANIFEST}  (from favicon v${fv})`);
}

main().catch(e => { console.error(e); process.exit(1); });

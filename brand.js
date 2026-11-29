/* ═══════════════════════════════════════════════════════════════════════════
   THE LOGO, IN ONE PLACE

   The studio's logo is three drawings, kept in assets/brand/ as the source:

     soboof-logo.svg   the brush mark and the name in one stroke: the bar, the homepage
     soboof-mark.svg   the mark alone: the page titles, the footer, the browser tab
     soboof-name.svg   the name alone: kept for use elsewhere

   Replace one (by hand, or in Studio's Logo tab) and build: everything else is
   made from those three here, every build, so nothing can drift from them:

     assets/brand/soboof.svg     the sprite every page draws from (<use href="…#logo">)
     assets/brand/favicon.svg    the browser tab's icon: the mark, gold on the dark ground
     assets/img/soboof-logo.svg  the logo the structured data names (search engines)

   and in every page, each <svg><use> of the sprite is given its drawing's own
   proportions (viewBox) and the sprite's version (?v=), the tab icon its
   version too, so a new logo is in its right shape everywhere and is fetched
   afresh rather than taken from a browser's cache. That covers the pages the
   build writes and the two it does not (journal/, 404.html).

   A drawing is cleaned on its way in (clean()): shapes only, nothing that runs
   or reaches outside the file, and one colour: whatever colours it was drawn
   in, it takes the colour of the text it stands in (gold by night, purple by
   day), so the theme and day mode keep working.
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KINDS = ['logo', 'mark', 'name'];
const NEEDED = ['logo', 'mark'];               // the pages draw these two; the name is kept, not drawn
const SRC = k => `assets/brand/soboof-${k}.svg`;
const SPRITE = 'assets/brand/soboof.svg';
const FAVICON = 'assets/brand/favicon.svg';
const LD_LOGO = 'assets/img/soboof-logo.svg';
const MAX_IN = 3 * 1024 * 1024;

const WHERE = {
  logo: 'The bar on every page, and the homepage, where it rises into the bar as you scroll.',
  mark: 'Beside the page titles (About, Journal, Mirbreak, Workshop), the footer, and the browser tab.',
  name: 'Not drawn on the site at present: kept with the other two for use elsewhere.',
};

/* ── cleaning a drawing ─────────────────────────────────────────────────── */

const TAGS = { g: 'g', path: 'path', rect: 'rect', circle: 'circle', ellipse: 'ellipse', line: 'line',
  polyline: 'polyline', polygon: 'polygon', defs: 'defs', clippath: 'clipPath', mask: 'mask' };
const LEAVES = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const SEE_THROUGH = new Set(['a', 'switch', 'svg']);   // their own tag goes, what is in them stays
const NUM = /^-?[\d.]+(?:e[-+]?\d+)?(?:px|%)?$/i;
const ATTRS = {
  d: v => /^[\d\s.,eE+\-MmZzLlHhVvCcSsQqTtAa]*$/.test(v),
  points: v => /^[\d\s.,eE+\-]*$/.test(v),
  transform: v => /^[\w\s.,()+\-]*$/.test(v),
  id: v => /^[A-Za-z_][\w.-]{0,80}$/.test(v),
  clipPathUnits: v => /^[a-zA-Z]+$/.test(v), maskUnits: v => /^[a-zA-Z]+$/.test(v), maskContentUnits: v => /^[a-zA-Z]+$/.test(v),
};
for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height']) ATTRS[k] = v => NUM.test(v);
const PAINT = ['fill', 'stroke'];
const STYLE_PROPS = {
  'fill-rule': v => /^(nonzero|evenodd)$/.test(v), 'clip-rule': v => /^(nonzero|evenodd)$/.test(v),
  'stroke-width': v => NUM.test(v), 'stroke-miterlimit': v => NUM.test(v),
  'stroke-linecap': v => /^(butt|round|square)$/.test(v), 'stroke-linejoin': v => /^(miter|round|bevel|arcs|miter-clip)$/.test(v),
  opacity: v => NUM.test(v), 'fill-opacity': v => NUM.test(v), 'stroke-opacity': v => NUM.test(v),
};
const REF = /^url\(\s*['"]?#([A-Za-z_][\w.-]*)['"]?\s*\)$/;

const decode = s => String(s).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&amp;/g, '&');
const decls = s => {
  const o = {};
  for (const part of String(s).split(';')) {
    const i = part.indexOf(':');
    if (i > 0) o[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
  }
  return o;
};
function attrsOf(s) {
  const o = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(s))) o[m[1]] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return o;
}
/** The rules of the drawing's <style> blocks that name a class (.cls-1{fill:#000}), as class → declarations. */
function classRules(text) {
  const rules = {};
  for (const [, css] of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    const plain = css.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, sel, body] of plain.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      for (const one of sel.split(',')) {
        const m = /^\s*(?:[a-z]+)?\.([\w-]+)\s*$/i.exec(one);
        if (m) rules[m[1]] = { ...(rules[m[1]] || {}), ...decls(body) };
      }
    }
  }
  return rules;
}
/** Path coordinates to the precision the drawing's size needs, re-joined so a
 *  rounded number never runs into the next one ("1.96.5" must not become "2.5"). */
function tidyPath(d, places) {
  const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
  const f = 10 ** places;
  let out = '', num = false;
  for (const t of toks) {
    if (/[a-zA-Z]/.test(t)) { out += t; num = false; continue; }
    let v = Math.round(parseFloat(t) * f) / f;
    if (Object.is(v, -0)) v = 0;
    const s = String(v).replace(/^(-?)0\./, '$1.');
    if (num && s[0] !== '-') out += ' ';
    out += s; num = true;
  }
  return out;
}

/**
 * An SVG file as the site keeps it: { viewBox, body, warnings }. `body` is the
 * drawing's shapes, cleaned. Throws, in words a person can act on, when the
 * file cannot be a logo.
 */
function clean(text) {
  text = String(text || '');
  if (text.length > MAX_IN) throw new Error('That file is over 3 MB: too large for a logo.');
  if (!/<svg[\s>]/i.test(text)) throw new Error('That is not an SVG file. Export the logo from Illustrator as SVG (File > Export > Export As > SVG).');
  const rules = classRules(text);
  const warnings = new Set();
  const colours = new Set();
  let root = null, out = '';
  const stack = [];                 // { tag, mode: 'keep' | 'see' | 'drop' | 'leaf' }
  const hidden = () => stack.some(s => s.mode === 'drop' || s.mode === 'leaf');
  const TOKEN = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<![A-Za-z][^>]*>|<\/\s*([A-Za-z][\w:.-]*)\s*>|<([A-Za-z][\w:.-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>|[^<]+|</g;
  let m;
  while ((m = TOKEN.exec(text))) {
    if (m[1]) {                                         // a closing tag
      const name = m[1].replace(/^svg:/i, '').toLowerCase();
      let i = stack.length - 1;
      while (i >= 0 && stack[i].tag !== name) i--;
      if (i < 0) continue;
      while (stack.length > i) {
        const s = stack.pop();
        if (s.mode === 'keep') out += `</${TAGS[s.tag]}>`;
      }
      if (!stack.length && root) break;                 // the end of the drawing
      continue;
    }
    if (!m[2]) continue;                                // words, comments, declarations: nothing of the drawing
    const name = m[2].replace(/^svg:/i, '').toLowerCase();
    const self = m[4] === '/';
    const a = attrsOf(m[3] || '');
    if (!root) {
      if (name !== 'svg') continue;
      root = a;
      if (!self) stack.push({ tag: 'svg', mode: 'see' });
      continue;
    }
    if (hidden()) { if (!self) stack.push({ tag: name, mode: 'drop' }); continue; }
    if (name === 'text' || name === 'tspan') warnings.add('It had live text, which was left out: turn the text into shapes first (Illustrator: Type > Create Outlines).');
    if (name === 'image') warnings.add('It had a picture (a bitmap) inside, which was left out: a logo here must be drawn shapes.');
    if (SEE_THROUGH.has(name)) { if (!self) stack.push({ tag: name, mode: 'see' }); continue; }
    if (!TAGS[name]) { if (!self) stack.push({ tag: name, mode: 'drop' }); continue; }

    /* Its look: the class's rules, then its own attributes, then its style="", as a browser weighs them. */
    const look = {};
    for (const c of String(a.class || '').split(/\s+/)) if (rules[c]) Object.assign(look, rules[c]);
    for (const [k, v] of Object.entries(a)) if (PAINT.includes(k) || k in STYLE_PROPS || k === 'clip-path' || k === 'mask' || k === 'display' || k === 'visibility') look[k] = v;
    if (a.style) Object.assign(look, decls(a.style));
    if (/^none$/i.test(look.display || '') || /^hidden$/i.test(look.visibility || '')) { if (!self) stack.push({ tag: name, mode: 'drop' }); continue; }

    const keep = [];
    for (const [k, v] of Object.entries(a)) if (ATTRS[k] && ATTRS[k](v.trim())) keep.push([k, v.trim()]);
    for (const p of PAINT) {
      const v = String(look[p] ?? '').trim().toLowerCase();
      if (!v || v === 'inherit') continue;
      if (v === 'none' || v === 'transparent') keep.push([p, 'none']);
      else { if (!v.startsWith('url(') && v !== 'currentcolor') colours.add(v); keep.push([p, 'currentColor']); }
    }
    for (const [k, ok] of Object.entries(STYLE_PROPS)) if (look[k] != null && ok(String(look[k]).trim())) keep.push([k, String(look[k]).trim()]);
    for (const k of ['clip-path', 'mask']) { const r = REF.exec(String(look[k] || '').trim()); if (r) keep.push([k, `url(#${r[1]})`]); }

    const open = `<${TAGS[name]}${keep.map(([k, v]) => ` ${k}="${v}"`).join('')}`;
    if (LEAVES.has(name)) { out += open + '/>'; if (!self) stack.push({ tag: name, mode: 'leaf' }); }
    else if (self) out += open + '/>';
    else { out += open + '>'; stack.push({ tag: name, mode: 'keep' }); }
  }
  if (!root) throw new Error('That file has no <svg> drawing in it.');

  /* Its frame: the viewBox, else its width and height. */
  let vb = String(root.viewBox || root.viewbox || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length !== 4 || !vb.every(Number.isFinite)) {
    const w = parseFloat(root.width), h = parseFloat(root.height);
    vb = Number.isFinite(w) && Number.isFinite(h) ? [0, 0, w, h] : [];
  }
  if (vb.length !== 4 || !(vb[2] > 0) || !(vb[3] > 0)) throw new Error('The drawing has no size (no viewBox, width or height). Export it again from Illustrator.');

  /* Coordinates to a tenth of a part in ten thousand of the drawing's size: no one can see that, and the file is smaller. */
  const places = Math.min(4, Math.max(1, Math.ceil(Math.log10(8000 / Math.max(vb[2], vb[3])))));
  out = out.replace(/ d="([^"]*)"/g, (_, d) => ` d="${tidyPath(d, places)}"`);
  /* Groups left empty go; a clip or mask that points at nothing goes too. */
  for (let prev; prev !== out;) { prev = out; out = out.replace(/<(g|defs|clipPath|mask)\b[^>]*>\s*<\/\1>/g, ''); }
  const ids = new Set([...out.matchAll(/ id="([^"]+)"/g)].map(x => x[1]));
  out = out.replace(/ (clip-path|mask)="url\(#([^)]+)\)"/g, (all, k, id) => (ids.has(id) ? all : ''));
  /* Ids nothing points at (Illustrator's layer names) go; a group left bare goes too, its shapes kept. */
  const used = new Set([...out.matchAll(/url\(#([^)]+)\)/g)].map(x => x[1]));
  out = out.replace(/ id="([^"]+)"/g, (all, id) => (used.has(id) ? all : ''));
  for (let prev; prev !== out;) { prev = out; out = out.replace(/<g>((?:(?!<\/?g\b)[\s\S])*)<\/g>/g, '$1'); }
  if (!/<(path|rect|circle|ellipse|line|polyline|polygon)\b/.test(out)) {
    throw new Error('No shapes were found in it. If the logo is text, turn it into shapes first (Illustrator: Type > Create Outlines).');
  }
  if (colours.size > 1) warnings.add(`It was drawn in ${colours.size} colours; the site draws it in one: gold by night, purple by day.`);
  const fmt = n => String(Math.round(n * 1000) / 1000);
  return { viewBox: vb.map(fmt).join(' '), body: out, warnings: [...warnings] };
}

/** A cleaned drawing as a file of its own: black on nothing, as Illustrator would show it. */
const standalone = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${c.viewBox}">${c.body}</svg>\n`;
/** Ids made unique to one drawing, for when several share a file (the sprite). */
const prefixIds = (body, p) => body.replace(/ id="([^"]+)"/g, ` id="${p}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}-$1)`);
const version = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);

/* ── making everything from the three ───────────────────────────────────── */

function writeIfChanged(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return true;
}

/** The three drawings as they stand: cleaned, or why one cannot be. */
function read(repo) {
  const L = {};
  for (const k of KINDS) {
    const f = path.join(repo, SRC(k));
    if (!fs.existsSync(f)) { if (NEEDED.includes(k)) throw new Error(`${SRC(k)} is missing: every logo on the site is drawn from it.`); continue; }
    try { L[k] = clean(fs.readFileSync(f, 'utf8')); }
    catch (e) { throw new Error(`${SRC(k)}: ${e.message}`); }
  }
  return L;
}

/**
 * The sprite, the tab icon and the structured data's logo, from the three
 * drawings; then every page's logos given their shape and version. Returns
 * what it did, for the build's log.
 */
function build(repo) {
  const L = read(repo);
  const sprite = '<svg xmlns="http://www.w3.org/2000/svg">\n' +
    KINDS.filter(k => L[k]).map(k => `<symbol id="${k}" viewBox="${L[k].viewBox}">${prefixIds(L[k].body, k)}</symbol>`).join('\n') +
    '\n</svg>\n';
  const [x, y, w, h] = L.mark.viewBox.split(' ').map(Number);
  const side = Math.max(w, h) * 1.24;
  const r3 = n => Math.round(n * 10) / 10;
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r3(side)} ${r3(side)}">` +
    `<rect width="${r3(side)}" height="${r3(side)}" rx="${r3(side * 0.137)}" fill="#1a1814"/>` +
    `<g transform="translate(${r3((side - w) / 2 - x)} ${r3((side - h) / 2 - y)})" fill="#e8c547">${prefixIds(L.mark.body, 'fav')}</g></svg>\n`;
  const wrote = [];
  if (writeIfChanged(path.join(repo, SPRITE), sprite)) wrote.push(SPRITE);
  if (writeIfChanged(path.join(repo, FAVICON), favicon)) wrote.push(FAVICON);
  if (writeIfChanged(path.join(repo, LD_LOGO), standalone(L.logo))) wrote.push(LD_LOGO);
  const v = version(sprite), fv = version(favicon);
  const viewBoxes = Object.fromEntries(Object.entries(L).map(([k, c]) => [k, c.viewBox]));
  const pages = syncPages(repo, { v, fv, viewBoxes });
  const warnings = Object.fromEntries(Object.entries(L).map(([k, c]) => [k, c.warnings]));
  /* The phone and search icons (icons.js) are pictures of favicon.svg; their
     manifest names the favicon version they were made from. */
  const manifest = path.join(repo, 'site.webmanifest');
  if (!fs.existsSync(manifest) || !fs.readFileSync(manifest, 'utf8').includes(`v=${fv}`))
    warnings.mark.push('The phone and search icons were made from an older mark: run  node icons.js  to remake them.');
  return { v, fv, viewBoxes, wrote, pages, warnings };
}

/** Every HTML page of the site, the build's and the hand-kept ones (not src/: the build's own sources stay as written). */
function pagesIn(repo) {
  const skip = new Set(['.git', 'node_modules', 'tools', 'src', 'assets', 'data']);
  const found = [];
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || (dir === repo && skip.has(e.name))) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) found.push(p);
    }
  };
  walk(repo);
  return found;
}

function syncPages(repo, { v, fv, viewBoxes }) {
  const USE = /<svg\b([^>]*)>(\s*)<use\s+href="\/assets\/brand\/soboof\.svg(?:\?v=[\w-]*)?#(logo|mark|name)"\s*\/>/g;
  const ICON = /href="\/assets\/brand\/favicon\.svg(?:\?v=[\w-]*)?"/g;
  let touched = 0;
  for (const file of pagesIn(repo)) {
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('/assets/brand/')) continue;
    const next = html
      .replace(USE, (all, attrs, ws, k) => {
        if (!viewBoxes[k]) return all;
        const a = /\sviewBox="[^"]*"/.test(attrs) ? attrs.replace(/\sviewBox="[^"]*"/, ` viewBox="${viewBoxes[k]}"`) : `${attrs} viewBox="${viewBoxes[k]}"`;
        return `<svg${a}>${ws}<use href="/assets/brand/soboof.svg?v=${v}#${k}"/>`;
      })
      .replace(ICON, `href="/assets/brand/favicon.svg?v=${fv}"`);
    if (next !== html) { fs.writeFileSync(file, next); touched++; }
  }
  return touched;
}

/** What Studio's Logo tab shows: each drawing, its shape, where it is drawn. */
function status(repo) {
  const sprite = path.join(repo, SPRITE);
  const v = fs.existsSync(sprite) ? version(fs.readFileSync(sprite, 'utf8')) : '';
  const fav = path.join(repo, FAVICON);
  return {
    v, fv: fs.existsSync(fav) ? version(fs.readFileSync(fav, 'utf8')) : '',
    kinds: KINDS.map(k => {
      const f = path.join(repo, SRC(k));
      const there = fs.existsSync(f);
      let viewBox = '', problem = '';
      if (there) { try { viewBox = clean(fs.readFileSync(f, 'utf8')).viewBox; } catch (e) { problem = e.message; } }
      return { kind: k, file: SRC(k), there, viewBox, problem, where: WHERE[k], bytes: there ? fs.statSync(f).size : 0, needed: NEEDED.includes(k) };
    }),
  };
}

module.exports = { KINDS, SRC, clean, standalone, build, status };

/* node brand.js: the same as the build's brand step, on its own. */
if (require.main === module) {
  const r = build(__dirname);
  console.log(`logo v${r.v}: ${r.wrote.length ? r.wrote.join(', ') : 'files unchanged'}; ${r.pages} page(s) brought up to date`);
}

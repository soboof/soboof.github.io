/* ═══════════════════════════════════════════════════════════════════════════
   EDITS MADE ON THE PAGE IN STUDIO, PUT OVER THE PAGE AS IT LOADS

   Studio's page editor (tools/studio/editor.js) writes words and pictures
   back into the site's own sources, so most edits are simply in the HTML.
   What has no source to live in is kept in data/site.json and handed to the
   page by the build as <script id="sbf-site">:

     layout  sections moved or hidden, which side a section's 3D slot is on,
             and how many columns a grid of cards has;
     cards   a card's place in its grid, its size, or that it is hidden;
     pos     an element's text alignment, a move, and its edges lined up with
             another's (applyPos);
     text    words that could not be found exactly once in a source;
     img     the same, for a picture.

   The homepage's 3D slots ride in the same block and are read by
   home-scene.js.

   How an edit finds its element, so the editor and this file always agree:
   each is named by what it is (t: words, i: a picture, c: a card, g: a grid)
   and a hash of what the page shipped with there (the words, the picture's
   address, the card's text), numbered where the same thing comes twice. A
   section is named by its id. So moving markup around keeps its edits, and an
   element whose stock content changed no longer matches: its edit is left
   unused rather than put over words it was not made for.

   window.SBF is what the editor uses: the index, and the same appliers.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /** FNV-1a, base 36: short, and the same in every browser. */
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

  const SKIP = 'script,style,svg,canvas,noscript,template,.model-rail,#scene-state-hud,.sbf-ui,.sbf-block,[data-sbf-skip]';
  const TEXT = 'h1,h2,h3,h4,h5,h6,p,li,figcaption,blockquote,dt,dd,label,small,a,button,div,span,strong,em';
  const BLOCK = 'div,p,ul,ol,li,section,article,aside,h1,h2,h3,h4,h5,h6,table,figure,img,picture,svg,canvas,video,iframe,blockquote,form,input,select,textarea,button,header,footer,nav,main,dl,hr';

  /** Words that may be typed in: text, line breaks and the inline marks the site's copy uses, links kept. */
  /* Classes, and a span's inline style, are kept: the site's own copy uses them
     (the hero's second line is a span with its own size), and an edit written
     back into a source must not strip what was there. Nothing that runs. */
  const KEEP = { B: ['class'], STRONG: ['class'], I: ['class'], EM: ['class'], BR: [], SMALL: ['class'], SUP: [], SUB: [], CODE: [],
    SPAN: ['class', 'style'], A: ['href', 'target', 'rel', 'class'] };
  function cleanHtml(html) {
    const box = document.createElement('div');
    box.innerHTML = String(html || '');
    (function walk(node) {
      for (const ch of Array.from(node.childNodes)) {
        if (ch.nodeType === 3) continue;
        if (ch.nodeType !== 1) { ch.remove(); continue; }
        const keep = KEEP[ch.tagName];
        if (!keep) {
          if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE)$/.test(ch.tagName)) { ch.remove(); continue; }
          if (/^(DIV|P)$/.test(ch.tagName) && ch.previousSibling) node.insertBefore(document.createElement('br'), ch);
          walk(ch);
          while (ch.firstChild) node.insertBefore(ch.firstChild, ch);
          ch.remove();
          continue;
        }
        for (const a of Array.from(ch.attributes)) if (!keep.includes(a.name)) ch.removeAttribute(a.name);
        if (/url\(|expression|javascript:/i.test(ch.getAttribute('style') || '')) ch.removeAttribute('style');
        if (ch.tagName === 'A') {
          const href = ch.getAttribute('href') || '';
          if (!/^(https?:|mailto:|tel:|\/|#)/i.test(href)) ch.removeAttribute('href');
        }
        walk(ch);
      }
    })(box);
    return box.innerHTML.replace(/(<br>\s*)+$/, '').trim().slice(0, 20000);
  }
  const cleanSrc = s => (/^(https:\/\/|\/(?!\/))[^\s"'<>]+$/.test(String(s || '')) || /^data:image\/(jpeg|png|webp|gif);base64,/.test(String(s || '')) ? String(s) : null);

  /* ── the index ────────────────────────────────────────────────────────── */
  function counted(items, of) {
    const seen = {};
    for (const it of items) { const h = of(it); const n = seen[h] = (seen[h] || 0) + 1; it.occ = n - 1; it.key += h + (n > 1 ? '.' + (n - 1) : ''); }
    return items;
  }
  /** A grid of cards: a CSS grid whose children are alike (one tag, one first class), two or more. */
  function isCardGrid(el) {
    const kids = Array.from(el.children).filter(k => !k.matches('script,style'));
    if (kids.length < 2) return false;
    if (getComputedStyle(el).display !== 'grid') return false;
    const sig = k => k.tagName + '.' + (k.classList[0] || '');
    return kids.every(k => sig(k) === sig(kids[0]));
  }

  let IDX = null;
  function index() {
    if (IDX) return IDX;
    const root = document.body;
    const inSkip = el => !!el.closest(SKIP);
    /* Words: the outermost element holding only inline content. */
    const leaves = [];
    for (const el of root.querySelectorAll(TEXT)) {
      if (inSkip(el) || !norm(el.textContent)) continue;
      if (el.querySelector(BLOCK)) continue;
      if (leaves.some(p => p.contains(el))) continue;
      leaves.push(el);
    }
    const texts = counted(leaves.map(el => ({ key: 't:', el, stock: el.innerHTML.trim() })), it => hash(norm(it.stock)));
    const imgs = counted(Array.from(root.querySelectorAll('img')).filter(el => !inSkip(el) && el.getAttribute('src'))
      .map(el => ({ key: 'i:', el, stockSrc: el.getAttribute('src') })), it => hash(it.stockSrc));
    const gridEls = Array.from(root.querySelectorAll('div,ul,ol,section')).filter(el => !inSkip(el) && !el.closest('header,footer') && isCardGrid(el));
    const grids = counted(gridEls.map(el => ({ key: 'g:', el })), it => hash(it.el.className + '|' + it.el.children.length));
    const cards = [];
    for (const g of grids) {
      const items = counted(Array.from(g.el.children).map((el, i) => ({ key: 'c:', el, grid: g.key, at: i })), it => hash(g.key + '|' + norm(it.el.textContent).slice(0, 160) + '|' + ((it.el.querySelector('img') || {}).src || '')));
      cards.push(...items);
    }
    const sections = Array.from(root.querySelectorAll('section[id]')).filter(el => !el.parentElement.closest('section') && !inSkip(el))
      .map(el => ({ id: el.id, el, rail: el.querySelector('.model-rail'), stockSide: el.classList.contains('rail-left') ? 'left' : el.classList.contains('rail-right') ? 'right' : null }));
    /* Where the sections stood, so a new order is put into the same places. */
    const slots = sections.map(s => ({ parent: s.el.parentNode, mark: document.createComment('sbf-slot') }));
    sections.forEach((s, i) => s.el.parentNode.insertBefore(slots[i].mark, s.el));
    texts.forEach(t => (t.el.__sbfText = t));
    imgs.forEach(t => (t.el.__sbfImg = t));
    cards.forEach(t => (t.el.__sbfCard = t));
    IDX = { texts, imgs, grids, cards, sections, slots };
    return IDX;
  }

  /* ── putting the edits over the page ──────────────────────────────────── */
  let styled = false;
  function ensureStyle() {
    if (styled) return;
    styled = true;
    const css = ['[data-sbf-hidden],[data-sbf-del]{display:none!important}', '.sbf-span{position:relative;z-index:1}',
      '@media(min-width:901px){[data-sbf-size="wide"]{grid-column:span 2}[data-sbf-size="full"]{grid-column:1/-1}' +
      [1, 2, 3, 4, 5, 6].map(n => `[data-sbf-cols="${n}"]{grid-template-columns:repeat(${n},minmax(0,1fr))!important}`).join('') + '}'].join('\n');
    const st = document.createElement('style');
    st.id = 'sbf-site-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function applyText(text, img) {
    const ix = index();
    for (const t of ix.texts) t.el.innerHTML = text && typeof text[t.key] === 'string' ? cleanHtml(text[t.key]) : t.stock;
    for (const t of ix.imgs) {
      const src = img && cleanSrc(img[t.key]);
      if (src) { t.el.setAttribute('src', src); t.el.removeAttribute('srcset'); } else if (t.el.getAttribute('src') !== t.stockSrc) t.el.setAttribute('src', t.stockSrc);
    }
  }
  function applyCards(cards) {
    ensureStyle();
    const c = cards || {};
    for (const t of index().cards) {
      const s = c[t.key] || {};
      if (Number.isFinite(s.o)) t.el.style.order = String(s.o); else t.el.style.removeProperty('order');
      if (s.size === 'wide' || s.size === 'full') t.el.dataset.sbfSize = s.size; else delete t.el.dataset.sbfSize;
      if (s.hidden) t.el.dataset.sbfHidden = ''; else delete t.el.dataset.sbfHidden;
    }
  }
  function applyLayout(layout) {
    ensureStyle();
    const L = layout || {};
    const ix = index();
    const ids = ix.sections.map(s => s.id);
    const order = (Array.isArray(L.order) ? L.order.filter(id => ids.includes(id)) : []);
    for (const id of ids) if (!order.includes(id)) order.push(id);
    order.forEach((id, i) => {
      const s = ix.sections.find(x => x.id === id);
      const slot = ix.slots[i];
      slot.mark.parentNode.insertBefore(s.el, slot.mark.nextSibling);
    });
    const hidden = Array.isArray(L.hidden) ? L.hidden : [];
    for (const s of ix.sections) {
      if (hidden.includes(s.id)) s.el.dataset.sbfHidden = ''; else delete s.el.dataset.sbfHidden;
      const side = (L.side && L.side[s.id]) || s.stockSide;
      if (s.stockSide && side) { s.el.classList.toggle('rail-left', side === 'left'); s.el.classList.toggle('rail-right', side === 'right'); }
    }
    for (const g of ix.grids) {
      const n = L.cols && L.cols[g.key];
      if (n >= 1 && n <= 6) g.el.dataset.sbfCols = String(n | 0); else delete g.el.dataset.sbfCols;
    }
    placeBlocks();
    window.dispatchEvent(new Event('resize'));
  }
  /**
   * Sections added in Studio (assets/js/blocks.js) stand after another
   * section (data-after: its id, another added section's, 'top' or 'end').
   * The build writes them there; this puts them back there after the layout
   * moved the page's own sections, and the editor calls it when one moves.
   * `list` is [{ id, after }] in their order; the page's own order without it.
   */
  function placeBlocks(list) {
    const items = (list || Array.from(document.querySelectorAll('section.sbf-block')).map(el => ({ id: el.id, after: el.dataset.after })))
      .map(b => ({ ...b, el: document.getElementById(b.id) })).filter(b => b.el);
    const own = () => Array.from(document.querySelectorAll('section[id]')).filter(s => !s.classList.contains('sbf-block') && !s.parentElement.closest('section'));
    const placed = new Set();
    let lastTop = null;
    for (let pass = 0; pass < 3; pass++) {
      for (const b of items) {
        if (placed.has(b.id)) continue;
        if (b.after === 'top') {
          const first = own()[0];
          if (lastTop) lastTop.after(b.el); else if (first) first.before(b.el);
          lastTop = b.el;
        } else if (/^el:/.test(b.after) && layerEl(b.after.slice(3))) {
          /* After one element of the page (a picture: after its figure, so a card has no empty frame left in it). */
          const t = layerEl(b.after.slice(3));
          (t.tagName === 'IMG' ? t.closest('figure') || t : t).after(b.el);
        } else if (b.after !== 'end' && !/^el:/.test(b.after) && document.getElementById(b.after) && (!/^b-/.test(b.after) || placed.has(b.after))) {
          document.getElementById(b.after).after(b.el);
        } else if (b.after === 'end' || pass === 2 || !document.getElementById(b.after)) {
          const foot = document.querySelector('body > footer') || document.querySelector('footer');
          if (foot) foot.before(b.el); else document.body.appendChild(b.el);
        } else continue;
        b.el.dataset.after = b.after;
        placed.add(b.id);
      }
    }
  }
  function apply(page) {
    const p = page || {};
    applyText(p.text, p.img);
    applyCards(p.cards);
    applyLayout(p.layout);
    applyDel(p.del);
    applySpan(p.span);
    applyZ(p.z);
    applyPos(p.pos);
    /* An added section, or something in one, may carry a layer of its own (assets/js/blocks.js). */
    if (document.querySelector('section.sbf-block[style*="z-index"], .sbf-block [style*="z-index"]')) layering(true);
  }

  /* ── layers ───────────────────────────────────────────────────────────────
     Any edited element can be given a layer (`z`, by its key: words, a
     picture, a card, or a section as `s:<id>`, the hero as `s:hero`): below 0
     it stands behind the 3D models, above 0 in front of them, and a higher
     number in front of a lower one where they overlap.
     The page as built made every section a layer of its own at 2 over the
     3D canvas at 1, which kept anything inside a section from ever going
     behind the models. With a layer set, the canvas goes to 0 and the
     sections to auto: the canvas comes first in the page, so everything is
     painted over it as before, and a layer number now counts against the
     canvas wherever the element is. */
  /* body{isolation:isolate}: the page paints its background on <body>, and an element with a negative layer was
     drawn under that background and vanished. Made the frame layers count in, the page reads: its background,
     what is set behind, the 3D models, the rest of the page. */
  let layered = false;
  function layering(on) {
    if (!on || layered) return;
    layered = true;
    const st = document.createElement('style');
    st.id = 'sbf-layers';
    /* An element behind the canvas sits under its section and the boxes around it, which would take its clicks:
       those let clicks through to their children (data-sbf-pass, set by applyZ), so it still takes its own. */
    st.textContent = 'body{isolation:isolate}#scene-canvas{z-index:0!important}.hero,body>section,section.sbf-block,body>footer{z-index:auto!important}'
      + '[data-sbf-pass]{pointer-events:none}[data-sbf-pass]>:not([data-sbf-pass]){pointer-events:auto}';
    document.head.appendChild(st);
  }
  const KEY_Z = /^(t|i|c|s):[A-Za-z0-9_.:-]{1,80}$/;
  /** The element a layer key names, or null. */
  function layerEl(key) {
    const ix = index();
    if (key.startsWith('s:')) {
      const id = key.slice(2);
      return id === 'hero' ? document.querySelector('.hero') : document.getElementById(id);
    }
    const hit = ix.texts.find(t => t.key === key) || ix.imgs.find(t => t.key === key) || ix.cards.find(t => t.key === key);
    return hit ? hit.el : null;
  }
  let zDone = [];
  function applyZ(z) {
    document.querySelectorAll('[data-sbf-pass]').forEach(el => el.removeAttribute('data-sbf-pass'));
    for (const el of zDone) {
      el.style.removeProperty('z-index');
      if (el.dataset.sbfZpos) { el.style.removeProperty('position'); delete el.dataset.sbfZpos; }
    }
    zDone = [];
    const list = Object.entries(z || {}).filter(([k, v]) => KEY_Z.test(k) && Number.isInteger(v) && v >= -10 && v <= 10);
    if (!list.length) return;
    layering(true);
    for (const [k, v] of list) {
      const el = layerEl(k);
      if (!el) continue;
      if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; el.dataset.sbfZpos = '1'; }
      /* Important: layering() sets every top-level section to z-index:auto!important, which an inline value alone loses to. */
      el.style.setProperty('z-index', String(v), 'important');
      zDone.push(el);
      if (v < 0) for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) p.setAttribute('data-sbf-pass', '');
    }
  }

  /* ── deleted ──────────────────────────────────────────────────────────────
     Elements deleted in Studio (`del`, by key: words t:, a picture i:, a card
     c:, a section's 3D slot r:<its id>): taken off the page with their space
     closed up, not hidden in place. A picture takes its figure with it; a
     slot its column and the room its section kept for it. Each comes back
     from Studio's Deleted list. */
  const KEY_DEL = /^(t|i|c|r):[A-Za-z0-9_.:-]{1,80}$/;
  let delDone = [];
  function applyDel(del) {
    ensureStyle();
    for (const el of delDone) el.removeAttribute('data-sbf-del');
    delDone = [];
    const hero = document.querySelector('.hero');
    const secs = index().sections.concat(hero ? [{ id: 'hero', el: hero, rail: hero.querySelector('.model-rail') }] : []).filter(s => s.el && s.rail);
    for (const s of secs) {
      if (s.el.dataset.sbfRailSide) { s.el.classList.add('rail-' + s.el.dataset.sbfRailSide); delete s.el.dataset.sbfRailSide; }
    }
    const list = (Array.isArray(del) ? del : []).filter(k => typeof k === 'string' && KEY_DEL.test(k));
    for (const k of list) {
      if (k.startsWith('r:')) {
        const s = secs.find(x => x.id === k.slice(2));
        if (!s) continue;
        s.rail.setAttribute('data-sbf-del', ''); delDone.push(s.rail);
        const side = s.el.classList.contains('rail-left') ? 'left' : s.el.classList.contains('rail-right') ? 'right' : '';
        if (side) { s.el.dataset.sbfRailSide = side; s.el.classList.remove('rail-' + side); }
        continue;
      }
      const el = layerEl(k);
      if (!el) continue;
      const box = el.tagName === 'IMG' ? el.closest('figure') || el : el;
      box.setAttribute('data-sbf-del', ''); delDone.push(box);
    }
    placeBlocks();
    window.dispatchEvent(new Event('resize'));
  }

  /* ── words running over what is beside them ───────────────────────────────
     `span` (by a words' key): its box made w% of the width it has, growing
     right, both sides or left, the growth given back by negative margins, so
     nothing beside it moves and the words lie over it, in front unless their
     layer (applyZ, after) says otherwise. */
  let spanDone = [];
  function applySpan(span) {
    ensureStyle();
    for (const el of spanDone) { for (const p of ['width', 'max-width', 'margin-left', 'margin-right']) el.style.removeProperty(p); el.classList.remove('sbf-span'); }
    spanDone = [];
    for (const [k, v] of Object.entries(span || {})) {
      if (!/^t:[A-Za-z0-9_.-]{1,80}$/.test(k) || !v || typeof v.w !== 'number' || !isFinite(v.w)) continue;
      const el = layerEl(k);
      if (!el) continue;
      const w = Math.round(Math.min(400, Math.max(110, v.w))), grow = w - 100;
      const left = v.dir === 'left' ? grow : v.dir === 'both' ? grow / 2 : 0;
      el.style.width = w + '%'; el.style.maxWidth = 'none';
      el.style.marginLeft = -left + '%'; el.style.marginRight = -(grow - left) + '%';
      el.classList.add('sbf-span');
      spanDone.push(el);
    }
  }

  /* ── where things stand: aligned, moved, lined up (2026-12-03) ──────────────
     `pos` (by an element's key: words t:, a picture i:, a card c:):
       ta      its words' alignment: left, center, right or justify;
       dx, dy  moved that many px (Studio's nudge or drag);
       ax      one of its edges (e: left, center, right) lined up with the same
               edge of another element (to: its key) or of the page's margins
               (to: 'margin');
       ay      the same up and down (e: top, middle, bottom; to: a key);
       phone   moved and lined up on a phone too. Under 981px the page is one
               column and things stand elsewhere, so by default only the text
               alignment holds there.
     A move or a line-up is a shift (the `translate` property, added to any the
     element has of its own), so nothing around it moves. Line-ups are measured
     again whenever the page's size or layout changes, so they hold at every
     width. On an axis that is lined up, a move is not used. */
  const KEY_POS = /^(t|i|c):[A-Za-z0-9_.:-]{1,80}$/;
  const POS_X = ['left', 'center', 'right'], POS_Y = ['top', 'middle', 'bottom'];
  const PX = v => (typeof v === 'number' && isFinite(v) ? Math.round(Math.min(3000, Math.max(-3000, v))) : 0);
  function cleanPos(v) {
    if (!v || typeof v !== 'object') return null;
    const line = (l, edges) => (l && edges.includes(l.e) && (l.to === 'margin' && edges === POS_X || KEY_POS.test(String(l.to))) ? { e: l.e, to: String(l.to) } : null);
    const o = {};
    if (['left', 'center', 'right', 'justify'].includes(v.ta)) o.ta = v.ta;
    if (PX(v.dx)) o.dx = PX(v.dx);
    if (PX(v.dy)) o.dy = PX(v.dy);
    const ax = line(v.ax, POS_X), ay = line(v.ay, POS_Y);
    if (ax) o.ax = ax;
    if (ay) o.ay = ay;
    if (v.phone && (o.dx || o.dy || ax || ay)) o.phone = true;
    return Object.keys(o).length ? o : null;
  }
  /** The page's margins: the edges of the sections' content (1280px wide at most, 28px in; 22px on a phone). */
  function margins() {
    const w = document.documentElement.clientWidth;
    const m = w <= 980 ? 22 : Math.max(0, (w - 1280) / 2) + 28;
    return { left: m, right: w - m, top: 0, bottom: 0 };
  }
  const edgeAt = (r, e) => (e === 'left' ? r.left : e === 'right' ? r.right : e === 'center' ? (r.left + r.right) / 2
    : e === 'top' ? r.top : e === 'bottom' ? r.bottom : (r.top + r.bottom) / 2);
  /** A translate value's two parts (they may hold calc()s), or 0px 0px. */
  function parts(t) {
    if (!t || t === 'none') return ['0px', '0px'];
    const out = []; let depth = 0, cur = '';
    for (const ch of t) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ' ' && !depth) { if (cur) out.push(cur); cur = ''; } else cur += ch; }
    if (cur) out.push(cur);
    return [out[0] || '0px', out[1] || '0px'];
  }
  /* A shift is set with the element's transitions off for that moment: a site's `transition: all`
     (the buttons have one) would otherwise animate every shift, and be read back half way. */
  function still(el, fn) {
    const tr = el.style.transition;
    el.style.transition = 'none';
    fn();
    void getComputedStyle(el).translate;   // settled with no transition, so turning them back on starts none
    el.style.transition = tr;
  }
  let posDone = [], posMoved = [];
  function applyPos(pos) {
    for (const d of posDone) { still(d.el, () => { d.el.style.translate = d.was; }); d.el.style.textAlign = d.taWas; }
    posDone = []; posMoved = [];
    for (const [k, raw] of Object.entries(pos || {})) {
      const v = KEY_POS.test(k) && cleanPos(raw);
      const el = v && layerEl(k);
      if (!el) continue;
      const d = { key: k, el, v, was: el.style.translate, taWas: el.style.textAlign };
      if (v.ta) el.style.textAlign = v.ta;
      posDone.push(d);
      if (v.dx || v.dy || v.ax || v.ay) posMoved.push(d);
    }
    placePos();
  }
  /** Shift each moved or lined-up element: twice round, so one lined up with another that moves lands where that one went. */
  function placePos() {
    if (!posMoved.length) return;
    const phone = document.documentElement.clientWidth <= 980;
    const target = (l, self) => {
      if (l.to === 'margin') return margins();
      const t = layerEl(l.to), r = t && t !== self && t.isConnected ? t.getBoundingClientRect() : null;
      return r && (r.width || r.height) ? r : null;
    };
    for (let pass = 0; pass < 2; pass++) for (const d of posMoved) still(d.el, () => {
      d.el.style.translate = d.was;
      const v = d.v;
      if (phone && !v.phone) return;
      const [bx, by] = parts(getComputedStyle(d.el).translate);
      const me = d.el.getBoundingClientRect();
      let sx = v.dx || 0, sy = v.dy || 0;
      if (v.ax) { const r = target(v.ax, d.el); if (r) sx = edgeAt(r, v.ax.e) - edgeAt(me, v.ax.e); }
      if (v.ay) { const r = target(v.ay, d.el); if (r) sy = edgeAt(r, v.ay.e) - edgeAt(me, v.ay.e); }
      if (Math.abs(sx) < 0.25 && Math.abs(sy) < 0.25) return;
      d.el.style.translate = `calc(${bx} + ${sx.toFixed(2)}px) calc(${by} + ${sy.toFixed(2)}px)`;
    });
  }
  /* Measured again when the page's size or layout changes (pictures and fonts coming in, the
     window resized, Studio's layout): a shift changes no size, so this never sets itself off. */
  let posQueued = false;
  const queuePos = () => { if (posQueued || !posMoved.length) return; posQueued = true; requestAnimationFrame(() => { posQueued = false; placePos(); }); };
  window.addEventListener('resize', queuePos);
  window.addEventListener('load', queuePos);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queuePos);
  if (window.ResizeObserver) new ResizeObserver(queuePos).observe(document.body);

  function read() {
    try { const el = document.getElementById('sbf-site'); return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; }
  }
  const site = read() || { v: 1, page: {} };
  index();
  if (site.page && Object.keys(site.page).length) apply(site.page);

  window.SBF = { hash, cleanHtml, cleanSrc, index, apply, applyText, applyCards, applyLayout, applyZ, applyDel, applySpan, applyPos, placePos, cleanPos, margins, edgeAt, layering, layerEl, placeBlocks, site };
})();

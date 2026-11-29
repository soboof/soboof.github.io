/* ═══════════════════════════════════════════════════════════════════════════
   THE HERO'S MARK, INTO THE BAR

   At the top of the homepage there is no bar: the big mark (the studio's
   logo, #hero-mark) stands over the hero scene. Scrolling carries it,
   shrinking, from where it stands to the bar's brand (header .brand), and the
   bar fades in as it lands; scrolling back brings it out again. The mark does
   not scroll away with the page while it travels: it is held where its journey
   says, so the reader sees it go up into the bar.

   html.intro-top is on while the mark has not landed (index.css hides the bar
   then). Reduced motion: no journey, the bar comes in at the first scroll.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const mark = document.getElementById('hero-mark');
  // It lands on the bar's logo itself (drawn a little past the bar's padding), not the link box round it.
  const brand = document.querySelector('header .brand-sig') || document.querySelector('header .brand');
  if (!mark || !brand) return;
  const root = document.documentElement;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // Where the mark stands with nothing done to it, in the page (not the window).
  let home = null;
  function measure() {
    mark.style.transform = 'none';
    const r = mark.getBoundingClientRect();
    home = { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
    frame();
  }

  function frame() {
    if (!home) return;
    const b = brand.getBoundingClientRect();
    // The journey takes as long as the mark's own height and its distance to the bar, scrolled.
    const span = Math.max(120, home.y + home.h * 0.6);
    const p = Math.min(1, Math.max(0, window.scrollY / span));
    const landed = still ? window.scrollY > 4 : p >= 0.92;
    root.classList.toggle('intro-top', !landed);
    if (still) { mark.style.transform = 'none'; mark.style.opacity = landed ? '0' : '1'; return; }
    const e = ease(p);
    // From where it stands at the top of the page to the brand, its height to the brand's.
    const k = 1 + (b.height / home.h - 1) * e;
    const x = home.x + (b.left - home.x) * e;
    const y = home.y + (b.top - home.y) * e;
    // Its untouched place in the window is home.y - scrollY: the transform takes it from there.
    mark.style.transform = `translate(${x - home.x}px, ${y - (home.y - window.scrollY)}px) scale(${k})`;
    mark.style.opacity = String(p < 0.8 ? 1 : Math.max(0, 1 - (p - 0.8) / 0.15));
    mark.style.visibility = p >= 0.97 ? 'hidden' : 'visible';
  }

  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; frame(); }); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { home = null; requestAnimationFrame(measure); });
  if (document.readyState === 'complete') measure(); else window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  // Before anything is measured, hide the bar if the page opens at its top.
  if (window.scrollY < 4) root.classList.add('intro-top');
})();

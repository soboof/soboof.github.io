/* Mobile menu. Under 980px the whole top bar — sections, the two tools and the
   call to action — folds behind the hamburger; the panel drops out of the
   header and closes again on choose, Escape, an outside click, or a resize
   back to desktop. Lives beside the header partial, so it reaches the artwork
   pages too (they do not load theme.js). */
(function () {
  var btn = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');
  if (!btn || !links) return;

  function set(open) {
    links.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    set(!links.classList.contains('open'));
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('click', function (e) {
    if (!links.contains(e.target) && !btn.contains(e.target)) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') set(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) set(false);
  });
})();


/* SOBOOF typed onto the bar's owl, a letter at a time, whenever the bar comes
   in: at load where the bar shows, and on the homepage each time the big mark
   lands in it (html.intro-top goes off). Reduced motion: written at once. */
(function () {
  var el = document.querySelector('header .brand-type');
  if (!el) return;
  var word = el.getAttribute('data-text') || 'SOBOOF';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = null;
  function type() {
    clearInterval(timer);
    if (still) { el.textContent = word; return; }
    var i = 0; el.textContent = ''; el.classList.add('typing');
    timer = setInterval(function () {
      i++; el.textContent = word.slice(0, i);
      if (i >= word.length) { clearInterval(timer); setTimeout(function () { el.classList.remove('typing'); }, 1400); }
    }, 110);
  }
  var root = document.documentElement;
  var hidden = function () { return root.classList.contains('intro-top'); };
  var was = hidden();
  if (!was) type();
  new MutationObserver(function () { var now = hidden(); if (was && !now) type(); if (now) el.textContent = ''; was = now; })
    .observe(root, { attributes: true, attributeFilter: ['class'] });
})();

/* The bar in day colours while it stands over a light photograph section
   (.proj-backdrop: Mirbreak), back to the page's own as the section leaves it.
   It goes over once the photograph's brush edge has passed under the bar. */
(function () {
  var header = document.querySelector('header');
  var secs = document.querySelectorAll('.proj-backdrop');
  if (!header || !secs.length) return;
  var queued = false;
  function check() {
    queued = false;
    var mid = header.getBoundingClientRect().bottom - 8, over = false;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      var edge = parseFloat(getComputedStyle(secs[i]).getPropertyValue('--edge')) || 150;
      if (mid > r.top + edge * 0.6 && mid < r.bottom - edge * 0.6) { over = true; break; }
    }
    header.classList.toggle('bar-day', over);
  }
  function soon() { if (!queued) { queued = true; requestAnimationFrame(check); } }
  window.addEventListener('scroll', soon, { passive: true });
  window.addEventListener('resize', soon);
  check();
})();

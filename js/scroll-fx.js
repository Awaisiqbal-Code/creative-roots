/**
 * Creative Roots — Scroll FX (scroll-ratio animations)
 *
 * Makes scrolling feel alive on mobile and desktop:
 *  1. A thin scroll-progress bar at the top of the page (brand green → orange),
 *     so visitors always see how far down the page they are.
 *  2. Scroll-ratio fade-up: any element with [data-sr] fades and rises in
 *     proportion to how far it has scrolled into the viewport (a "ratio"
 *     animation — the element is 0% visible at the bottom edge of the screen
 *     and 100% visible once its top is well inside the viewport), instead of
 *     a plain on/off reveal.
 *  3. Hero parallax: the hero banner text drifts down gently as you scroll
 *     past the hero, so the text moves slower than the page (depth effect).
 *
 * Everything is driven by one requestAnimationFrame loop on scroll, uses
 * passive listeners, and is fully disabled when the visitor prefers reduced
 * motion. If JavaScript is off, [data-sr] elements stay fully visible.
 */
(function () {
  'use strict';

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---- 1. Scroll progress bar ---- */
  var bar = document.createElement('div');
  bar.className = 'cr-scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* ---- 2 + 3. Elements to animate ---- */
  var srEls = Array.prototype.slice.call(document.querySelectorAll('[data-sr]'));
  var hero = document.querySelector('.hero-section--full');

  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight || 1;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var doc = document.documentElement;
    var max = (doc.scrollHeight - vh) || 1;

    /* Progress bar: 0% at top, 100% at bottom. */
    bar.style.width = (Math.min(100, Math.max(0, (scrollY / max) * 100))).toFixed(2) + '%';

    /* Scroll-ratio fade-up: 0 when the element's top is at the bottom edge
       of the screen, 1 once its top is 60% up the screen. */
    for (var i = 0; i < srEls.length; i++) {
      var el = srEls[i];
      var rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) {
        // Off-screen: only set when it changes, to avoid layout work.
        if (el.dataset.srState !== '0') { el.style.setProperty('--sr', '0'); el.dataset.srState = '0'; }
        continue;
      }
      var p = (vh - rect.top) / (vh * 0.4);
      p = Math.min(1, Math.max(0, p));
      el.style.setProperty('--sr', p.toFixed(3));
      el.dataset.srState = p >= 1 ? '1' : 'mid';
    }

    /* Hero parallax: banner text drifts down at 20% of scroll speed,
       capped at 60px, only while the hero is on screen. */
    if (hero) {
      var heroRect = hero.getBoundingClientRect();
      if (heroRect.bottom > 0 && heroRect.top < vh) {
        var shift = Math.min(60, Math.max(0, scrollY * 0.2));
        hero.style.setProperty('--hero-parallax', shift.toFixed(1) + 'px');
      }
    }
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
  update();
})();

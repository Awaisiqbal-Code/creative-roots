// Professional testimonial slider: one large elegant review at a time, sliding left/right,
// auto-rotating, with dots + arrows. Used by category pages and the homepage.
// initTestiSlider({ trackId, dotsId, prevId, nextId, sliderId, slides: [html, ...] })
function initTestiSlider(opts) {
  var track = document.getElementById(opts.trackId);
  if (!track || !opts.slides || !opts.slides.length) return;
  track.innerHTML = opts.slides.map(function (s) {
    return '<div class="testi-slide">' + s + '</div>';
  }).join('');
  var dotsWrap = document.getElementById(opts.dotsId);
  var current = 0;
  var n = opts.slides.length;
  var timer = null;
  function goTo(i) {
    current = (i + n) % n;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    if (dotsWrap) {
      var dots = dotsWrap.querySelectorAll('.testi-dot');
      dots.forEach(function (d, di) { d.classList.toggle('is-active', di === current); });
    }
  }
  if (dotsWrap) {
    dotsWrap.innerHTML = opts.slides.map(function (_, i) {
      return '<button class="testi-dot' + (i === 0 ? ' is-active' : '') + '" data-i="' + i + '" aria-label="Review ' + (i + 1) + '"></button>';
    }).join('');
    dotsWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.testi-dot');
      if (b) { goTo(parseInt(b.getAttribute('data-i'), 10)); restart(); }
    });
  }
  var prev = document.getElementById(opts.prevId);
  var next = document.getElementById(opts.nextId);
  if (prev) prev.addEventListener('click', function () { goTo(current - 1); restart(); });
  if (next) next.addEventListener('click', function () { goTo(current + 1); restart(); });
  function restart() {
    if (timer) clearInterval(timer);
    if (n > 1) timer = setInterval(function () { goTo(current + 1); }, 6000);
  }
  var slider = document.getElementById(opts.sliderId);
  if (slider) {
    slider.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    slider.addEventListener('mouseleave', restart);
  }
  restart();
}
// One slide's inner HTML: big quote, stars, name + company + service. No avatar circle.
function testiSlideHtml(t) {
  return '<div class="testi-quote-mark">&ldquo;</div>'
    + '<div class="testi-stars">' + '<i class="fa-solid fa-star"></i>'.repeat(t.rating || 5) + '</div>'
    + '<p class="testi-quote">&ldquo;' + t.quote + '&rdquo;</p>'
    + '<div class="testi-person"><strong>' + t.client + '</strong>'
    + '<span>' + t.company + '</span>'
    + '<span class="testi-service">' + t.service + '</span></div>';
}

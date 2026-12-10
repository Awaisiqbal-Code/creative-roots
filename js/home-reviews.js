// Homepage reviews: all real client testimonials, professional slider (one large review at a time).
(function () {
  function render() {
    if (typeof CATEGORIES_CONFIG === 'undefined' || typeof initTestiSlider !== 'function' || typeof testiSlideHtml !== 'function') return;
    var all = [];
    CATEGORIES_CONFIG.getAllCategories().forEach(function (c) {
      (c.testimonials || []).forEach(function (t) {
        all.push({ client: t.client, company: t.company, quote: t.quote, rating: t.rating || 5, service: c.name });
      });
    });
    if (!all.length) return;
    initTestiSlider({
      trackId: 'homeReviewsTrack', dotsId: 'homeReviewsDots', prevId: 'homeReviewsPrev', nextId: 'homeReviewsNext',
      sliderId: 'homeReviewsSlider', slides: all.map(testiSlideHtml)
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();

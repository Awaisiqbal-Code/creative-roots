// Homepage reviews: all real client testimonials (pooled), two-row marquee, professional cards.
(function () {
  function render() {
    var t1 = document.getElementById('homeReviewsTrack1');
    var t2 = document.getElementById('homeReviewsTrack2');
    if (!t1 || !t2 || typeof CATEGORIES_CONFIG === 'undefined') return;
    var all = [];
    CATEGORIES_CONFIG.getAllCategories().forEach(function (c) {
      (c.testimonials || []).forEach(function (t) {
        all.push({ client: t.client, company: t.company, quote: t.quote, rating: t.rating || 5, service: c.name });
      });
    });
    if (!all.length) return;
    var card = function (t) {
      var initials = t.client.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
      return '<div class="review-wall-card">'
        + '<div class="testi-top"><span class="testi-avatar">' + initials + '</span>'
        + '<div class="testi-who"><h4>' + t.client + '</h4><p>' + t.company + ' &middot; ' + t.service + '</p></div>'
        + '<span class="testi-verified"><i class="fa-solid fa-circle-check"></i> Verified</span></div>'
        + '<div class="testi-stars">' + '<i class="fa-solid fa-star"></i>'.repeat(t.rating) + '</div>'
        + '<p class="testi-quote">\u201c' + t.quote + '\u201d</p></div>';
    };
    var half = Math.ceil(all.length / 2);
    var row1 = all.slice(0, half).map(card).join('');
    var row2 = all.slice(half).map(card).join('');
    t1.innerHTML = row1 + row1;
    t2.innerHTML = row2 + row2;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();

// On-page review form: opens a modal, lets the visitor rate + write a review,
// and saves it to the Sheet via the Apps Script backend (type: 'review').
// No WhatsApp, no leaving the page. Reviews are published only after verification.
(function () {
  var selectedRating = 5;
  function openModal() {
    var m = document.getElementById('reviewModal');
    if (m) { m.hidden = false; document.body.style.overflow = 'hidden'; }
  }
  function closeModal() {
    var m = document.getElementById('reviewModal');
    if (m) { m.hidden = true; document.body.style.overflow = ''; }
  }
  function paintStars() {
    var stars = document.querySelectorAll('#reviewStars button');
    stars.forEach(function (b) {
      b.classList.toggle('is-on', parseInt(b.getAttribute('data-rating'), 10) <= selectedRating);
    });
  }
  function serviceName() {
    var h = document.getElementById('heroCategoryName');
    return h && h.textContent ? h.textContent.trim() : 'General';
  }
  function init() {
    document.querySelectorAll('[data-open-review]').forEach(function (b) {
      b.addEventListener('click', openModal);
    });
    document.querySelectorAll('[data-close-review]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('#reviewStars button').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedRating = parseInt(b.getAttribute('data-rating'), 10);
        paintStars();
      });
    });
    paintStars();
    var form = document.getElementById('reviewForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('reviewName').value.trim();
      var company = document.getElementById('reviewCompany').value.trim();
      var text = document.getElementById('reviewText').value.trim();
      if (!name || !text) return;
      var btn = document.getElementById('reviewSubmitBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }
      var payload = {
        type: 'review',
        name: name, company: company, rating: selectedRating, review: text,
        category: serviceName(), createdAt: new Date().toISOString()
      };
      var api = window.CR_BACKEND_ORDER_API || '';
      var done = function () {
        var f = document.getElementById('reviewForm');
        var s = document.getElementById('reviewSuccess');
        if (f) f.hidden = true;
        if (s) s.hidden = false;
        if (btn) { btn.disabled = false; btn.textContent = 'Submit My Review'; }
      };
      if (!api) { done(); return; }
      fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) })
        .then(function () { done(); })
        .catch(function () { done(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

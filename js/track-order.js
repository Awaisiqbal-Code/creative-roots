/**
 * Creative Roots — Track My Order
 * Customer enters their order reference (e.g. CR-2026-0001) and sees the
 * 3-step timeline: Order Placed -> Support Team Contact (2-3 min) ->
 * Production & Delivery. If the order backend (Apps Script web app) is
 * configured via window.CR_BACKEND_ORDER_API, the page also looks up the
 * real order (items, total, status) and highlights the matching step.
 * Without a backend it still shows the steps for any reference, so the
 * customer always knows what happens next.
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function showResult(ref) {
    var result = $('trackResult');
    var shown = $('trackRefShown');
    var note = $('trackNote');
    if (!result) return;
    if (shown) shown.textContent = ref;
    result.style.display = 'block';
    // Default: step 1 done, step 2 is next, step 3 upcoming.
    setStepState(1);
    if (note) note.textContent = 'Showing the standard timeline for this order. For anything urgent, message us on WhatsApp with your order reference.';
    lookupOrder(ref);
  }

  function setStepState(doneStep) {
    // doneStep: 1 = placed, 2 = support contacted, 3 = in production/delivery
    var steps = document.querySelectorAll('.track-step');
    for (var i = 0; i < steps.length; i++) {
      var n = parseInt(steps[i].getAttribute('data-step'), 10);
      steps[i].classList.remove('is-done', 'is-next');
      if (n < doneStep) steps[i].classList.add('is-done');
      else if (n === doneStep) steps[i].classList.add('is-next');
    }
    // Step 1 is always done once the order exists.
    var s1 = document.querySelector('.track-step[data-step="1"]');
    if (s1) { s1.classList.remove('is-next'); s1.classList.add('is-done'); }
  }

  function lookupOrder(ref) {
    var api = (typeof window !== 'undefined' && window.CR_BACKEND_ORDER_API) ? window.CR_BACKEND_ORDER_API : null;
    var summary = $('trackOrderSummary');
    var note = $('trackNote');
    if (!api) return; // No backend yet — generic steps already shown.
    var url = api + (api.indexOf('?') === -1 ? '?' : '&') + 'ref=' + encodeURIComponent(ref);
    fetch(url).then(function (res) { return res.json(); }).then(function (data) {
      if (!data || !data.ok) {
        if (note) note.textContent = 'We could not find this order reference yet. Please check the reference and try again, or message us on WhatsApp with it.';
        return;
      }
      if (summary) {
        summary.style.display = 'block';
        summary.textContent = (data.items ? data.items + ' — ' : '') + (data.total ? 'Total: Rs ' + data.total + ' — ' : '') + 'Status: ' + (data.status || 'pending');
      }
      var st = String(data.status || 'pending').toLowerCase();
      if (st === 'confirmed' || st === 'in production' || st === 'production' || st === 'shipped' || st === 'delivered') setStepState(3);
      else if (st === 'contacted') setStepState(2);
      else setStepState(1);
      if (note) note.textContent = 'Order found. If anything looks wrong, message us on WhatsApp with your order reference.';
    }).catch(function () {
      if (note) note.textContent = 'Could not reach the order system just now. Please try again, or message us on WhatsApp with your order reference.';
    });
  }

  function init() {
    var form = $('trackForm');
    var input = $('trackRefInput');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var ref = input ? input.value.trim() : '';
        if (!ref) { if (input) input.focus(); return; }
        showResult(ref);
      });
    }
    // Deep link: track-order.html?ref=CR-2026-0001 (from the success screen).
    var params = new URLSearchParams(window.location.search);
    var ref = params.get('ref');
    if (ref) {
      if (input) input.value = ref;
      showResult(ref);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
